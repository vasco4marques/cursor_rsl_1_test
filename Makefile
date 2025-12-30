.PHONY: help setup-backend setup-frontend setup run-backend run-frontend run clean

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

setup-backend: ## Setup backend (install, migrate, load seeds)
	cd backend && make setup

setup-frontend: ## Setup frontend (install dependencies)
	cd frontend && make setup

setup: setup-backend setup-frontend ## Setup both backend and frontend

run-backend: ## Run Django backend server
	cd backend && make runserver

run-frontend: ## Run Next.js frontend server
	cd frontend && make dev

run: ## Run both backend and frontend (in parallel)
	@echo "Starting backend and frontend servers..."
	@echo "Backend will run on http://localhost:8000"
	@echo "Frontend will run on http://localhost:3000"
	@trap 'kill 0' EXIT; \
	cd backend && make runserver & \
	cd frontend && make dev & \
	wait

clean: ## Clean both backend and frontend
	cd backend && make clean
	cd frontend && make clean

clean-backend: ## Clean backend only
	cd backend && make clean

clean-frontend: ## Clean frontend only
	cd frontend && make clean

