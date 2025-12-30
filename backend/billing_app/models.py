from django.db import models
from django.core.validators import RegexValidator, EmailValidator
from django.core.exceptions import ValidationError
from decimal import Decimal
from datetime import date
import re


# Enumerations
class SizeKind(models.TextChoices):
    SMALL = 'Small', 'Small'
    REGULAR = 'REG', 'Regular'
    LARGE = 'Large', 'Large'
    EXTRALARGE = 'ExtraLarge', 'ExtraLarge'


class UserRoleKind(models.TextChoices):
    ADMIN = 'Admin', 'Admin'
    MANAGER = 'Manager', 'Manager'
    OPERATOR = 'Operator', 'Operator'
    CUSTOMER = 'Customer', 'Customer'


class InvoiceStatusKind(models.TextChoices):
    PENDING = 'PEND', 'Pending'
    APPROVED = 'Approved', 'Approved'
    REJECTED = 'REJ', 'Rejected'
    ISSUED = 'Issued', 'Issued'
    PAID = 'Paid', 'Paid'
    DELETED = 'Deleted', 'Deleted'


class VATRateKind(models.TextChoices):
    STANDARD = 'Standard', 'Standard'
    REDUCED = 'Reduced', 'Reduced'
    SPECIAL = 'Special', 'Special'


# Helper validators
def validate_iban(value):
    """Validate IBAN format"""
    iban_pattern = r'^[A-Z]{2}\d{2}[A-Z0-9]{4,30}$'
    if not re.match(iban_pattern, value.replace(' ', '')):
        raise ValidationError('Invalid IBAN format')


def validate_fiscal_id(value):
    """Validate fiscal ID format"""
    if not value or len(value.replace(' ', '')) < 9:
        raise ValidationError('Invalid fiscal ID format')


# Models
class VAT(models.Model):
    """VAT Category"""
    Code = models.IntegerField(primary_key=True)
    Rate = models.CharField(max_length=20, choices=VATRateKind.choices, null=False)
    Name = models.CharField(max_length=30)
    Value = models.DecimalField(max_digits=5, decimal_places=2, null=False)

    class Meta:
        db_table = 'vat'
        verbose_name = 'VAT Category'
        verbose_name_plural = 'VAT Categories'

    def __str__(self):
        return f"{self.Name} ({self.Value}%)"


class Product(models.Model):
    """Product"""
    ID = models.AutoField(primary_key=True)
    Name = models.CharField(max_length=50)
    Description = models.CharField(max_length=50, blank=True, null=True)
    VATCode = models.ForeignKey(VAT, on_delete=models.PROTECT, db_column='VATCode', null=False)
    Value = models.DecimalField(max_digits=16, decimal_places=2, null=False, help_text="Price Without VAT")
    size = models.CharField(max_length=20, choices=SizeKind.choices, blank=True, null=True)

    class Meta:
        db_table = 'product'
        verbose_name = 'Product'
        verbose_name_plural = 'Products'

    @property
    def VATValue(self):
        """Derived VAT value from VAT category"""
        return self.VATCode.Value if self.VATCode else Decimal('0.00')

    @property
    def ValueWithVAT(self):
        """Price with VAT"""
        return self.Value * (1 + self.VATValue / 100)

    def __str__(self):
        return self.Name


class Customer(models.Model):
    """Customer"""
    ID = models.AutoField(primary_key=True)
    Name = models.CharField(max_length=50, null=False)
    fiscalID = models.CharField(
        max_length=12,
        null=False,
        unique=True,
        validators=[validate_fiscal_id],
        help_text="Customer's Fiscal Id"
    )
    BankID = models.CharField(
        max_length=34,
        validators=[validate_iban],
        blank=True,
        null=True,
        help_text="IBAN of customer's bank account"
    )
    email = models.EmailField(blank=True, null=True, validators=[EmailValidator()])
    phone = models.CharField(max_length=12, null=False)
    image = models.ImageField(upload_to='customer_images/', blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    additional_contact = models.TextField(blank=True, null=True)

    class Meta:
        db_table = 'customer'
        verbose_name = 'Customer'
        verbose_name_plural = 'Customers'

    def clean(self):
        super().clean()
        validate_fiscal_id(self.fiscalID)
        if self.BankID:
            validate_iban(self.BankID)

    def __str__(self):
        return self.Name


class CustomerVIP(Customer):
    """VIP Customer"""
    discountRate = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=Decimal('20.00'),
        help_text="Discount Rate (%)"
    )

    class Meta:
        db_table = 'customer_vip'
        verbose_name = 'VIP Customer'
        verbose_name_plural = 'VIP Customers'

    def __str__(self):
        return f"{self.Name} (VIP)"


class Invoice(models.Model):
    """Invoice"""
    ID = models.AutoField(primary_key=True)
    customer = models.ForeignKey(Customer, on_delete=models.PROTECT, null=False)
    creationDate = models.DateField(null=False, default=date.today)
    approvalDate = models.DateField(blank=True, null=True)
    dateIssue = models.DateField(blank=True, null=True)
    paidDate = models.DateField(blank=True, null=True)
    Status = models.CharField(
        max_length=20,
        choices=InvoiceStatusKind.choices,
        default=InvoiceStatusKind.PENDING
    )

    class Meta:
        db_table = 'invoice'
        verbose_name = 'Invoice'
        verbose_name_plural = 'Invoices'

    @property
    def Value(self):
        """Total value without VAT - sum of all invoice lines"""
        total = sum(line.Value for line in self.invoiceline_set.all())
        return Decimal(str(total)) if total else Decimal('0.00')

    @property
    def ValueWithVAT(self):
        """Total value with VAT - sum of all invoice lines with VAT"""
        total = sum(line.ValueWithVAT for line in self.invoiceline_set.all())
        return Decimal(str(total)) if total else Decimal('0.00')

    def __str__(self):
        return f"Invoice {self.ID} - {self.customer.Name}"


class InvoiceLine(models.Model):
    """Invoice Line"""
    ID = models.AutoField(primary_key=True)
    invoiceID = models.ForeignKey(Invoice, on_delete=models.CASCADE, db_column='invoiceID', null=False)
    order = models.IntegerField(null=False)
    productID = models.ForeignKey(Product, on_delete=models.PROTECT, db_column='productID', null=False)
    quantity = models.IntegerField(default=1)

    class Meta:
        db_table = 'invoice_line'
        verbose_name = 'Invoice Line'
        verbose_name_plural = 'Invoice Lines'
        unique_together = [['invoiceID', 'order']]

    @property
    def productVAT(self):
        """Derived VAT value from product"""
        return self.productID.VATValue

    @property
    def productPrice(self):
        """Derived price from product"""
        return self.productID.Value

    @property
    def Value(self):
        """Value without VAT"""
        return Decimal(str(self.quantity * self.productPrice))

    @property
    def ValueWithVAT(self):
        """Value with VAT"""
        return Decimal(str(self.Value * (1 + self.productVAT / 100)))

    def __str__(self):
        return f"Line {self.order} - {self.productID.Name} x{self.quantity}"


class ClosedInvoice(models.Model):
    """Closed Invoice for Archive"""
    ID = models.IntegerField(primary_key=True)
    customerID = models.ForeignKey(Customer, on_delete=models.PROTECT, db_column='customerID', null=False)
    dateCreation = models.DateField(null=False, default=date.today)
    dateApproval = models.DateField(blank=True, null=True)
    datePaid = models.DateField(blank=True, null=True)
    dateDeleted = models.DateField(blank=True, null=True)
    totalValueWithoutVAT = models.DecimalField(max_digits=16, decimal_places=2, null=False)
    totalValueWithVAT = models.DecimalField(max_digits=16, decimal_places=2, null=False)

    class Meta:
        db_table = 'closed_invoice'
        verbose_name = 'Closed Invoice'
        verbose_name_plural = 'Closed Invoices'

    def __str__(self):
        return f"Closed Invoice {self.ID}"


class User(models.Model):
    """User"""
    ID = models.AutoField(primary_key=True)
    login = models.CharField(
        max_length=50,
        null=False,
        unique=True,
        validators=[RegexValidator(regex=r'^[\w.@+-]+$')]
    )
    password = models.CharField(max_length=128, null=False)
    firsName = models.CharField(max_length=100, null=False)  # Note: typo in spec (firsName)
    lastName = models.CharField(max_length=100, null=False)
    email = models.EmailField(null=False, unique=True, validators=[EmailValidator()])
    active = models.BooleanField(default=True)
    userRole = models.CharField(
        max_length=20,
        choices=UserRoleKind.choices,
        default=UserRoleKind.OPERATOR
    )

    class Meta:
        db_table = 'user'
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f"{self.login} ({self.userRole})"

