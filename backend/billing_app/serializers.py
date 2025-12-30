from rest_framework import serializers
from django.contrib.auth.models import User as DjangoUser
from .models import (
    VAT, Product, Customer, CustomerVIP, Invoice, InvoiceLine,
    ClosedInvoice, User
)


class VATSerializer(serializers.ModelSerializer):
    class Meta:
        model = VAT
        fields = ['Code', 'Rate', 'Name', 'Value']


class ProductSerializer(serializers.ModelSerializer):
    VATValue = serializers.ReadOnlyField()
    ValueWithVAT = serializers.ReadOnlyField()
    VATCode_detail = VATSerializer(source='VATCode', read_only=True)

    class Meta:
        model = Product
        fields = ['ID', 'Name', 'Description', 'VATCode', 'VATCode_detail', 'VATValue', 'Value', 'ValueWithVAT', 'size']


class CustomerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Customer
        fields = ['ID', 'Name', 'fiscalID', 'BankID', 'email', 'phone', 'image', 'address', 'additional_contact']


class CustomerVIPSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomerVIP
        fields = ['ID', 'Name', 'fiscalID', 'BankID', 'email', 'phone', 'image', 'address', 'additional_contact', 'discountRate']


class InvoiceLineSerializer(serializers.ModelSerializer):
    productVAT = serializers.ReadOnlyField()
    productPrice = serializers.ReadOnlyField()
    Value = serializers.ReadOnlyField()
    ValueWithVAT = serializers.ReadOnlyField()
    productID_detail = ProductSerializer(source='productID', read_only=True)

    class Meta:
        model = InvoiceLine
        fields = ['ID', 'invoiceID', 'order', 'productID', 'productID_detail', 'quantity', 'productVAT', 'productPrice', 'Value', 'ValueWithVAT']


class InvoiceLineCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating invoice lines (without read-only fields)"""
    class Meta:
        model = InvoiceLine
        fields = ['order', 'productID', 'quantity']


class InvoiceSerializer(serializers.ModelSerializer):
    Value = serializers.ReadOnlyField()
    ValueWithVAT = serializers.ReadOnlyField()
    customer_detail = CustomerSerializer(source='customer', read_only=True)
    lines = InvoiceLineSerializer(source='invoiceline_set', many=True, read_only=True)

    class Meta:
        model = Invoice
        fields = [
            'ID', 'customer', 'customer_detail', 'creationDate', 'approvalDate',
            'dateIssue', 'paidDate', 'Status', 'Value', 'ValueWithVAT', 'lines'
        ]


class InvoiceCreateUpdateSerializer(serializers.ModelSerializer):
    lines = InvoiceLineCreateSerializer(many=True, required=False)

    class Meta:
        model = Invoice
        fields = [
            'ID', 'customer', 'creationDate', 'approvalDate',
            'dateIssue', 'paidDate', 'Status', 'lines'
        ]
        read_only_fields = ['ID']

    def create(self, validated_data):
        lines_data = validated_data.pop('lines', [])
        invoice = Invoice.objects.create(**validated_data)
        for line_data in lines_data:
            InvoiceLine.objects.create(invoiceID=invoice, **line_data)
        return invoice

    def update(self, instance, validated_data):
        lines_data = validated_data.pop('lines', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if lines_data is not None:
            # Delete existing lines and create new ones
            instance.invoiceline_set.all().delete()
            for line_data in lines_data:
                InvoiceLine.objects.create(invoiceID=instance, **line_data)

        return instance


class ClosedInvoiceSerializer(serializers.ModelSerializer):
    customerID_detail = CustomerSerializer(source='customerID', read_only=True)

    class Meta:
        model = ClosedInvoice
        fields = [
            'ID', 'customerID', 'customerID_detail', 'dateCreation',
            'dateApproval', 'datePaid', 'dateDeleted',
            'totalValueWithoutVAT', 'totalValueWithVAT'
        ]


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['ID', 'login', 'firsName', 'lastName', 'email', 'active', 'userRole', 'password']
        extra_kwargs = {
            'password': {'write_only': True, 'required': False}
        }

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        if not password:
            # Generate a default password if not provided
            import secrets
            password = secrets.token_urlsafe(12)
        
        # Create billing user
        user = User.objects.create(**validated_data)
        user.password = password  # Store plain password (as per spec - no email sending)
        user.save()
        
        # Create corresponding Django user for session authentication
        django_user, created = DjangoUser.objects.get_or_create(
            username=user.login,
            defaults={
                'email': user.email,
                'first_name': user.firsName,
                'last_name': user.lastName,
                'is_staff': False,
                'is_superuser': False
            }
        )
        if created or not django_user.check_password(password):
            django_user.set_password(password)
            django_user.save()
        
        return user
    
    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)
        
        # Update billing user fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        # Update password if provided
        if password:
            instance.password = password
            instance.save()
            
            # Update Django user password
            try:
                django_user = DjangoUser.objects.get(username=instance.login)
                django_user.set_password(password)
                django_user.email = instance.email
                django_user.first_name = instance.firsName
                django_user.last_name = instance.lastName
                django_user.save()
            except DjangoUser.DoesNotExist:
                # Create Django user if it doesn't exist
                DjangoUser.objects.create_user(
                    username=instance.login,
                    password=password,
                    email=instance.email,
                    first_name=instance.firsName,
                    last_name=instance.lastName
                )
        else:
            instance.save()
        
        return instance

