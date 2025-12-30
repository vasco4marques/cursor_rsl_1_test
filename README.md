# Billing System

A comprehensive billing system application built with Django (backend) and Next.js (frontend), implementing the RSL specification for managing customers, products, and invoices.

## Features

- **Customer Management**: Create, update, and manage customers with fiscal ID, bank information, and contact details
- **VIP Customers**: Special customer type with discount rates
- **Product Management**: Manage products with VAT categories and pricing
- **Invoice Management**: Complete invoice lifecycle from creation to payment
- **Invoice Approval Workflow**: Manager approval required before issuing invoices
- **Payment Tracking**: Track invoice payment status
- **User Management**: Role-based access control (Admin, Manager, Operator)
- **Invoice Archiving**: Annual archiving of paid invoices

## Technology Stack

- **Backend**: Django 4.2.7 + Django REST Framework
- **Frontend**: Next.js 14 + TypeScript + React
- **Database**: SQLite (default, can be changed to PostgreSQL/MySQL)

## Project Structure

```
.
├── backend/              # Django backend
│   ├── billing_system/   # Django project settings
│   ├── billing_app/     # Main application
│   └── manage.py
├── frontend/            # Next.js frontend
│   ├── app/             # Next.js app directory
│   ├── lib/             # API client and utilities
│   └── types/           # TypeScript type definitions
└── README.md
```

## Setup Instructions

### Quick Setup with Makefiles

The easiest way to set up and run the project is using the provided Makefiles:

**Setup everything:**
```bash
make setup
```

**Run both servers:**
```bash
make run
```

**View all available commands:**
```bash
make help
```

### Manual Setup

#### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
make install
# or: pip install -r requirements.txt
```

4. Run migrations and load seed data:
```bash
make setup
# or manually:
# make migrate
# make load_seeds
```

5. Create a superuser (optional, for Django admin):
```bash
make createsuperuser
```

6. Run the development server:
```bash
make runserver
# or: python manage.py runserver
```

The backend API will be available at `http://localhost:8000`

#### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
make install
# or: npm install
```

3. Create a `.env.local` file (optional):
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

4. Run the development server:
```bash
make dev
# or: npm run dev
```

The frontend will be available at `http://localhost:3000`

### Makefile Commands

**Root Makefile (project root):**
- `make setup` - Setup both backend and frontend
- `make run` - Run both servers in parallel
- `make run-backend` - Run only backend server
- `make run-frontend` - Run only frontend server
- `make clean` - Clean both projects

**Backend Makefile (`backend/`):**
- `make install` - Install Python dependencies
- `make migrate` - Run database migrations
- `make runserver` - Run Django development server
- `make load_seeds` - Load initial seed data
- `make setup` - Full setup (install + migrate + seeds)
- `make createsuperuser` - Create Django superuser
- `make shell` - Open Django shell
- `make test` - Run tests
- `make reset_db` - Reset database (delete and recreate)
- `make clean` - Clean Python cache files

**Frontend Makefile (`frontend/`):**
- `make install` - Install npm dependencies
- `make dev` - Run Next.js development server
- `make build` - Build for production
- `make start` - Start production server
- `make lint` - Run ESLint
- `make clean` - Clean build files and dependencies

## API Endpoints

### VAT
- `GET /api/vat/` - List all VAT categories
- `POST /api/vat/` - Create VAT category
- `GET /api/vat/{id}/` - Get VAT category details
- `PUT /api/vat/{id}/` - Update VAT category
- `DELETE /api/vat/{id}/` - Delete VAT category

### Products
- `GET /api/products/` - List products (supports `?search=` query)
- `POST /api/products/` - Create product
- `GET /api/products/{id}/` - Get product details
- `PUT /api/products/{id}/` - Update product
- `DELETE /api/products/{id}/` - Delete product

### Customers
- `GET /api/customers/` - List customers (supports `?search=` query)
- `POST /api/customers/` - Create customer
- `GET /api/customers/{id}/` - Get customer details
- `PUT /api/customers/{id}/` - Update customer
- `DELETE /api/customers/{id}/` - Delete customer

### Invoices
- `GET /api/invoices/` - List invoices (supports `?status=` and `?search=` queries)
- `POST /api/invoices/` - Create invoice
- `GET /api/invoices/{id}/` - Get invoice details
- `PUT /api/invoices/{id}/` - Update invoice
- `DELETE /api/invoices/{id}/` - Delete invoice
- `POST /api/invoices/{id}/approve/` - Approve invoice (Manager)
- `POST /api/invoices/{id}/reject/` - Reject invoice (Manager)
- `POST /api/invoices/{id}/issue/` - Issue invoice (Operator)
- `POST /api/invoices/{id}/confirm_payment/` - Confirm payment (Operator)
- `DELETE /api/invoices/{id}/delete_invoice/` - Delete pending invoice
- `GET /api/invoices/{id}/print/` - Get invoice for printing
- `POST /api/invoices/archive_paid_invoices/` - Archive paid invoices from last year (Admin)

### Users
- `GET /api/users/` - List users (supports `?role=` query)
- `POST /api/users/` - Create user
- `GET /api/users/{id}/` - Get user details
- `PUT /api/users/{id}/` - Update user
- `DELETE /api/users/{id}/` - Delete user

## User Roles

- **Admin**: Manages users and technical features, can archive invoices
- **Manager**: Approves/rejects invoices
- **Operator**: Creates and manages invoices, customers, and products

## Invoice Workflow

1. **Create**: Operator creates an invoice with customer and invoice lines
2. **Pending**: Invoice is in pending status, waiting for approval
3. **Approval**: Manager approves or rejects the invoice
4. **Issued**: Operator issues the approved invoice
5. **Paid**: Operator confirms payment
6. **Archived**: Admin archives paid invoices from previous year

## Data Model

The system implements the following entities:
- VAT (VAT Categories)
- Product
- Customer
- CustomerVIP (extends Customer)
- Invoice
- InvoiceLine
- ClosedInvoice (for archiving)
- User

## Development Notes

- The system uses Django REST Framework for API endpoints
- Frontend uses Next.js 14 with App Router
- Authentication is session-based (can be extended to token-based)
- All derived fields (VAT values, totals) are calculated as properties
- Invoice archiving is triggered manually (can be automated with cron jobs)

## License

This project is for educational purposes.

