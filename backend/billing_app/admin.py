from django.contrib import admin
from .models import (
    VAT, Product, Customer, CustomerVIP, Invoice, InvoiceLine,
    ClosedInvoice, User
)


@admin.register(VAT)
class VATAdmin(admin.ModelAdmin):
    list_display = ['Code', 'Name', 'Rate', 'Value']
    search_fields = ['Name', 'Code']


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['ID', 'Name', 'VATCode', 'Value', 'ValueWithVAT', 'size']
    list_filter = ['VATCode', 'size']
    search_fields = ['Name', 'Description']


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ['ID', 'Name', 'fiscalID', 'email', 'phone']
    search_fields = ['Name', 'fiscalID', 'email']


@admin.register(CustomerVIP)
class CustomerVIPAdmin(admin.ModelAdmin):
    list_display = ['ID', 'Name', 'fiscalID', 'discountRate']
    search_fields = ['Name', 'fiscalID']


class InvoiceLineInline(admin.TabularInline):
    model = InvoiceLine
    extra = 1
    fields = ['order', 'productID', 'quantity', 'Value', 'ValueWithVAT']
    readonly_fields = ['Value', 'ValueWithVAT']


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ['ID', 'customer', 'creationDate', 'Status', 'Value', 'ValueWithVAT']
    list_filter = ['Status', 'creationDate']
    search_fields = ['ID', 'customer__Name']
    inlines = [InvoiceLineInline]
    readonly_fields = ['Value', 'ValueWithVAT']


@admin.register(InvoiceLine)
class InvoiceLineAdmin(admin.ModelAdmin):
    list_display = ['ID', 'invoiceID', 'order', 'productID', 'quantity', 'Value', 'ValueWithVAT']
    list_filter = ['invoiceID']
    readonly_fields = ['productVAT', 'productPrice', 'Value', 'ValueWithVAT']


@admin.register(ClosedInvoice)
class ClosedInvoiceAdmin(admin.ModelAdmin):
    list_display = ['ID', 'customerID', 'dateCreation', 'datePaid', 'totalValueWithoutVAT', 'totalValueWithVAT']
    list_filter = ['dateCreation', 'datePaid']
    search_fields = ['ID', 'customerID__Name']


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['ID', 'login', 'firsName', 'lastName', 'email', 'userRole', 'active']
    list_filter = ['userRole', 'active']
    search_fields = ['login', 'email', 'firsName', 'lastName']

