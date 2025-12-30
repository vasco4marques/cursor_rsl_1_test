from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.utils import timezone
from django.db.models import Q
from datetime import date, datetime
import json

from .models import (
    VAT, Product, Customer, CustomerVIP, Invoice, InvoiceLine,
    ClosedInvoice, User, InvoiceStatusKind, UserRoleKind
)
from .serializers import (
    VATSerializer, ProductSerializer, CustomerSerializer, CustomerVIPSerializer,
    InvoiceSerializer, InvoiceCreateUpdateSerializer, InvoiceLineSerializer,
    ClosedInvoiceSerializer, UserSerializer
)


class VATViewSet(viewsets.ModelViewSet):
    """
    ViewSet for VAT CRUD operations
    GET    /api/vat/          - List all VAT
    POST   /api/vat/          - Create VAT
    GET    /api/vat/{id}/     - Get VAT detail
    PUT    /api/vat/{id}/     - Update VAT
    PATCH  /api/vat/{id}/     - Partial update VAT
    DELETE /api/vat/{id}/     - Delete VAT
    """
    queryset = VAT.objects.all()
    serializer_class = VATSerializer
    permission_classes = [IsAuthenticated]


class ProductViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Product CRUD operations
    GET    /api/products/          - List all products (supports ?search=)
    POST   /api/products/          - Create product
    GET    /api/products/{id}/     - Get product detail
    PUT    /api/products/{id}/     - Update product
    PATCH  /api/products/{id}/     - Partial update product
    DELETE /api/products/{id}/     - Delete product
    """
    queryset = Product.objects.select_related('VATCode').all()
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(Name__icontains=search) | Q(Description__icontains=search)
            )
        return queryset
    
    def destroy(self, request, *args, **kwargs):
        """Override destroy to check for invoice line references"""
        instance = self.get_object()
        # Check if product is used in any invoice lines
        from .models import InvoiceLine
        if InvoiceLine.objects.filter(productID=instance).exists():
            return Response(
                {'error': 'Cannot delete product: it is used in invoice lines'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return super().destroy(request, *args, **kwargs)


class CustomerViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Customer CRUD operations
    GET    /api/customers/          - List all customers (supports ?search=)
    POST   /api/customers/          - Create customer
    GET    /api/customers/{id}/     - Get customer detail
    PUT    /api/customers/{id}/     - Update customer
    PATCH  /api/customers/{id}/     - Partial update customer
    DELETE /api/customers/{id}/     - Delete customer
    """
    queryset = Customer.objects.all()
    serializer_class = CustomerSerializer
    permission_classes = [IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
    
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(Name__icontains=search) | Q(fiscalID__icontains=search) | Q(email__icontains=search)
            )
        return queryset


class CustomerVIPViewSet(viewsets.ModelViewSet):
    """
    ViewSet for CustomerVIP CRUD operations
    GET    /api/customers-vip/          - List all VIP customers
    POST   /api/customers-vip/          - Create VIP customer
    GET    /api/customers-vip/{id}/     - Get VIP customer detail
    PUT    /api/customers-vip/{id}/     - Update VIP customer
    PATCH  /api/customers-vip/{id}/     - Partial update VIP customer
    DELETE /api/customers-vip/{id}/     - Delete VIP customer
    """
    queryset = CustomerVIP.objects.all()
    serializer_class = CustomerVIPSerializer
    permission_classes = [IsAuthenticated]


class InvoiceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Invoice CRUD operations
    GET    /api/invoices/          - List all invoices (supports ?status= and ?search=)
    POST   /api/invoices/          - Create invoice
    GET    /api/invoices/{id}/     - Get invoice detail
    PUT    /api/invoices/{id}/     - Update invoice
    PATCH  /api/invoices/{id}/     - Partial update invoice
    DELETE /api/invoices/{id}/     - Delete invoice
    
    Custom actions:
    POST   /api/invoices/{id}/approve/           - Approve invoice
    POST   /api/invoices/{id}/reject/             - Reject invoice
    POST   /api/invoices/{id}/issue/              - Issue invoice
    POST   /api/invoices/{id}/confirm_payment/   - Confirm payment
    DELETE /api/invoices/{id}/delete_invoice/    - Delete pending invoice
    GET    /api/invoices/{id}/print/              - Print invoice
    POST   /api/invoices/archive_paid_invoices/  - Archive paid invoices
    """
    queryset = Invoice.objects.select_related('customer').prefetch_related('invoiceline_set__productID').all()
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return InvoiceCreateUpdateSerializer
        return InvoiceSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(Status=status_filter)
        else:
            # By default, exclude archived/deleted invoices from the list
            queryset = queryset.exclude(Status=InvoiceStatusKind.DELETED)
        
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                Q(ID__icontains=search) | Q(customer__Name__icontains=search)
            )
        
        return queryset.order_by('-creationDate')

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):
        """Approve invoice (Manager only)"""
        invoice = self.get_object()
        if invoice.Status != InvoiceStatusKind.PENDING:
            return Response(
                {'error': 'Only pending invoices can be approved'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        invoice.Status = InvoiceStatusKind.APPROVED
        invoice.approvalDate = date.today()
        invoice.save()
        
        serializer = self.get_serializer(invoice)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def reject(self, request, pk=None):
        """Reject invoice (Manager only)"""
        invoice = self.get_object()
        if invoice.Status != InvoiceStatusKind.PENDING:
            return Response(
                {'error': 'Only pending invoices can be rejected'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        invoice.Status = InvoiceStatusKind.REJECTED
        invoice.save()
        
        serializer = self.get_serializer(invoice)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def issue(self, request, pk=None):
        """Issue invoice (Operator only)"""
        invoice = self.get_object()
        if invoice.Status != InvoiceStatusKind.APPROVED:
            return Response(
                {'error': 'Only approved invoices can be issued'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        invoice.Status = InvoiceStatusKind.ISSUED
        invoice.dateIssue = date.today()
        invoice.save()
        
        serializer = self.get_serializer(invoice)
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def confirm_payment(self, request, pk=None):
        """Confirm payment (Operator only)"""
        invoice = self.get_object()
        if invoice.Status != InvoiceStatusKind.ISSUED:
            return Response(
                {'error': 'Only issued invoices can be marked as paid'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        invoice.Status = InvoiceStatusKind.PAID
        invoice.paidDate = date.today()
        invoice.save()
        
        serializer = self.get_serializer(invoice)
        return Response(serializer.data)

    @action(detail=True, methods=['delete'])
    def delete_invoice(self, request, pk=None):
        """Delete invoice (only if pending)"""
        invoice = self.get_object()
        if invoice.Status != InvoiceStatusKind.PENDING:
            return Response(
                {'error': 'Only pending invoices can be deleted'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        invoice.Status = InvoiceStatusKind.DELETED
        invoice.save()
        
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=['get'])
    def print(self, request, pk=None):
        """Print invoice"""
        invoice = self.get_object()
        if invoice.Status not in [InvoiceStatusKind.APPROVED, InvoiceStatusKind.ISSUED, InvoiceStatusKind.PAID]:
            return Response(
                {'error': 'Invoice must be approved, issued, or paid to be printed'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        serializer = self.get_serializer(invoice)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def archive_paid_invoices(self, request):
        """Archive paid invoices from a specific year (Admin only)"""
        # Get year from request data
        year_data = request.data.get('year')
        
        # If year is not provided, default to previous year
        if year_data is None:
            year = date.today().year - 1
        else:
            # Convert to int if it's a string or other type
            try:
                year = int(year_data)
            except (ValueError, TypeError):
                return Response(
                    {'error': f'Invalid year provided: {year_data}. Year must be a number.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        # Validate year is reasonable (not too far in the future, not too old)
        current_year = date.today().year
        if year > current_year + 1:  # Allow current year and next year (for flexibility)
            return Response(
                {'error': f'Cannot archive invoices from year {year}. Year cannot be more than 1 year in the future.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if year < 2000:
            return Response(
                {'error': 'Year must be 2000 or later'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        start_date = date(year, 1, 1)
        end_date = date(year, 12, 31)
        
        # Filter paid invoices from the selected year
        # Use paidDate if available, otherwise use creationDate as fallback
        paid_invoices = Invoice.objects.filter(
            Status=InvoiceStatusKind.PAID
        ).filter(
            Q(paidDate__gte=start_date, paidDate__lte=end_date) |
            Q(paidDate__isnull=True, creationDate__gte=start_date, creationDate__lte=end_date)
        )
        
        archived_count = 0
        already_archived_count = 0
        for invoice in paid_invoices:
            # Check if already archived
            if ClosedInvoice.objects.filter(ID=invoice.ID).exists():
                already_archived_count += 1
                # Mark original invoice as deleted if not already
                if invoice.Status != InvoiceStatusKind.DELETED:
                    invoice.Status = InvoiceStatusKind.DELETED
                    invoice.save()
                continue
            
            # Create closed invoice record
            ClosedInvoice.objects.create(
                ID=invoice.ID,
                customerID=invoice.customer,
                dateCreation=invoice.creationDate,
                dateApproval=invoice.approvalDate,
                datePaid=invoice.paidDate,
                dateDeleted=date.today(),
                totalValueWithoutVAT=invoice.Value,
                totalValueWithVAT=invoice.ValueWithVAT
            )
            
            # Mark original invoice as deleted (archived)
            invoice.Status = InvoiceStatusKind.DELETED
            invoice.save()
            
            archived_count += 1
        
        total_found = paid_invoices.count()
        
        message = f'Archived {archived_count} invoices from {year}'
        if already_archived_count > 0:
            message += f' ({already_archived_count} were already archived)'
        if total_found == 0:
            message += f'. No paid invoices found for year {year}.'
        
        return Response({
            'message': message,
            'count': archived_count,
            'already_archived': already_archived_count,
            'total_found': total_found,
            'year': year
        })


class InvoiceLineViewSet(viewsets.ModelViewSet):
    """
    ViewSet for InvoiceLine CRUD operations
    GET    /api/invoice-lines/          - List all invoice lines
    POST   /api/invoice-lines/          - Create invoice line
    GET    /api/invoice-lines/{id}/     - Get invoice line detail
    PUT    /api/invoice-lines/{id}/     - Update invoice line
    PATCH  /api/invoice-lines/{id}/     - Partial update invoice line
    DELETE /api/invoice-lines/{id}/     - Delete invoice line
    """
    queryset = InvoiceLine.objects.select_related('invoiceID', 'productID').all()
    serializer_class = InvoiceLineSerializer
    permission_classes = [IsAuthenticated]


class ClosedInvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for ClosedInvoice read-only operations
    GET    /api/closed-invoices/          - List all closed invoices
    GET    /api/closed-invoices/{id}/     - Get closed invoice detail
    """
    queryset = ClosedInvoice.objects.select_related('customerID').all()
    serializer_class = ClosedInvoiceSerializer
    permission_classes = [IsAuthenticated]


class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for User CRUD operations
    GET    /api/users/          - List all users (supports ?role=)
    POST   /api/users/          - Create user
    GET    /api/users/{id}/     - Get user detail
    PUT    /api/users/{id}/     - Update user
    PATCH  /api/users/{id}/     - Partial update user
    DELETE /api/users/{id}/     - Delete user
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = super().get_queryset()
        role_filter = self.request.query_params.get('role', None)
        if role_filter:
            queryset = queryset.filter(userRole=role_filter)
        return queryset
    
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)
    
    def update(self, request, *args, **kwargs):
        return super().update(request, *args, **kwargs)
    
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)
