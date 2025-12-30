.PHONY: help install migrate runserver shell createsuperuser load_seeds test clean

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install Python dependencies
	pip install -r requirements.txt

migrate: ## Run database migrations
	python manage.py makemigrations billing_app
	python manage.py migrate

runserver: ## Run Django development server
	python manage.py runserver

shell: ## Open Django shell
	python manage.py shell

createsuperuser: ## Create Django superuser
	python manage.py createsuperuser

load_seeds: ## Load initial seed data
	python manage.py load_seeds

test: ## Run tests
	python manage.py test

clean: ## Clean Python cache files
	find . -type d -name "__pycache__" -exec rm -r {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type f -name "*.pyo" -delete
	find . -type d -name "*.egg-info" -exec rm -r {} + 2>/dev/null || true

reset_db: ## Reset database (delete and recreate)
	rm -f db.sqlite3
	python manage.py makemigrations billing_app
	python manage.py migrate
	python manage.py load_seeds

setup: install migrate load_seeds ## Full setup: install, migrate, and load seeds

