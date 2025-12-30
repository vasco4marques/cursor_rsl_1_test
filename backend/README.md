# Billing System - Backend

Django REST API backend for the Billing System application.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

3. Load seed data:
```bash
python manage.py load_seeds
```

4. Run server:
```bash
python manage.py runserver
```

## Django Admin

Access the admin panel at `http://localhost:8000/admin/` after creating a superuser:
```bash
python manage.py createsuperuser
```

## API Documentation

The API follows RESTful conventions. All endpoints require authentication (session-based).

Base URL: `http://localhost:8000/api/`

See main README.md for endpoint details.

