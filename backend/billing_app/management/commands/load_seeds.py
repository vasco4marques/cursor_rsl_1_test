from django.core.management.base import BaseCommand
from billing_app.models import VAT, Product, Customer, Invoice, InvoiceLine, User, UserRoleKind
from django.contrib.auth.models import User as DjangoUser
from decimal import Decimal


class Command(BaseCommand):
    help = 'Load initial data seeds'

    def handle(self, *args, **options):
        # Load VAT data
        vat_data = [
            {'Code': 1, 'Name': 'Standard', 'Rate': 'Standard', 'Value': Decimal('23.00')},
            {'Code': 2, 'Name': 'Reduced', 'Rate': 'Reduced', 'Value': Decimal('13.00')},
            {'Code': 3, 'Name': 'Special', 'Rate': 'Special', 'Value': Decimal('30.00')},
        ]
        
        for vat_item in vat_data:
            VAT.objects.update_or_create(Code=vat_item['Code'], defaults=vat_item)
            self.stdout.write(self.style.SUCCESS(f'Created/Updated VAT: {vat_item["Name"]}'))

        # Load Product data
        product_data = [
            {'ID': 1, 'Name': 'Product 1', 'VATCode_id': 1, 'Value': Decimal('100.99')},
            {'ID': 2, 'Name': 'Product 2', 'VATCode_id': 2, 'Value': Decimal('1000.00')},
        ]
        
        for product_item in product_data:
            Product.objects.update_or_create(ID=product_item['ID'], defaults=product_item)
            self.stdout.write(self.style.SUCCESS(f'Created/Updated Product: {product_item["Name"]}'))

        # Load Customer data
        customer_data = [
            {'ID': 1, 'Name': 'Customer 1', 'fiscalID': '999 888 777', 'phone': '123456789'},
            {'ID': 2, 'Name': 'Customer 2', 'fiscalID': '444 888 777', 'phone': '987654321'},
        ]
        
        for customer_item in customer_data:
            Customer.objects.update_or_create(ID=customer_item['ID'], defaults=customer_item)
            self.stdout.write(self.style.SUCCESS(f'Created/Updated Customer: {customer_item["Name"]}'))

        # Load Invoice data
        from datetime import date
        invoice_data = [
            {
                'ID': 91,
                'customer_id': 1,
                'creationDate': date(2022, 5, 12),
                'Status': 'Paid',
                'paidDate': date(2022, 5, 15)
            },
            {
                'ID': 92,
                'customer_id': 1,
                'creationDate': date(2022, 12, 31),
                'Status': 'Issued',
                'dateIssue': date(2023, 1, 1)
            },
        ]
        
        for invoice_item in invoice_data:
            Invoice.objects.update_or_create(ID=invoice_item['ID'], defaults=invoice_item)
            self.stdout.write(self.style.SUCCESS(f'Created/Updated Invoice: {invoice_item["ID"]}'))

        # Load InvoiceLine data
        invoice_line_data = [
            {'invoiceID_id': 91, 'order': 1, 'productID_id': 1, 'quantity': 1},
            {'invoiceID_id': 91, 'order': 2, 'productID_id': 2, 'quantity': 1},
        ]
        
        for line_item in invoice_line_data:
            InvoiceLine.objects.update_or_create(
                invoiceID_id=line_item['invoiceID_id'],
                order=line_item['order'],
                defaults=line_item
            )
            self.stdout.write(self.style.SUCCESS(f'Created/Updated InvoiceLine: Invoice {line_item["invoiceID_id"]}, Order {line_item["order"]}'))

        # Load User data
        user_data = {
            'login': 'vasco',
            'password': 'vasco',
            'firsName': 'Vasco',
            'lastName': 'Admin',
            'email': 'vasco@billing.com',
            'userRole': UserRoleKind.ADMIN,
            'active': True
        }
        
        user, created = User.objects.update_or_create(
            login=user_data['login'],
            defaults=user_data
        )
        
        # Create corresponding Django user for session authentication
        django_user, django_created = DjangoUser.objects.get_or_create(
            username=user_data['login'],
            defaults={
                'email': user_data['email'],
                'first_name': user_data['firsName'],
                'last_name': user_data['lastName'],
                'is_staff': True,
                'is_superuser': False
            }
        )
        if django_created:
            django_user.set_password(user_data['password'])
            django_user.save()
        
        self.stdout.write(self.style.SUCCESS(f'Created/Updated User: {user_data["login"]} ({user_data["userRole"]})'))

        self.stdout.write(self.style.SUCCESS('Successfully loaded all seed data!'))

