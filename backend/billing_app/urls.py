from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    VATViewSet, ProductViewSet, CustomerViewSet, CustomerVIPViewSet,
    InvoiceViewSet, InvoiceLineViewSet, ClosedInvoiceViewSet, UserViewSet
)
from .auth_views import login_view, logout_view, current_user_view, csrf_token_view

router = DefaultRouter()
router.register(r'vat', VATViewSet, basename='vat')
router.register(r'products', ProductViewSet, basename='product')
router.register(r'customers', CustomerViewSet, basename='customer')
router.register(r'customers-vip', CustomerVIPViewSet, basename='customer-vip')
router.register(r'invoices', InvoiceViewSet, basename='invoice')
router.register(r'invoice-lines', InvoiceLineViewSet, basename='invoice-line')
router.register(r'closed-invoices', ClosedInvoiceViewSet, basename='closed-invoice')
router.register(r'users', UserViewSet, basename='user')

urlpatterns = [
    path('auth/csrf-token/', csrf_token_view, name='csrf-token'),
    path('auth/login/', login_view, name='login'),
    path('auth/logout/', logout_view, name='logout'),
    path('auth/current-user/', current_user_view, name='current-user'),
    path('', include(router.urls)),
]

# CRUD endpoints are automatically provided by ViewSets:
# GET    /api/vat/              - List all VAT
# POST   /api/vat/              - Create VAT
# GET    /api/vat/{id}/         - Get VAT detail
# PUT    /api/vat/{id}/         - Update VAT
# DELETE /api/vat/{id}/         - Delete VAT
# (Same pattern for products, customers, invoices, users, etc.)

