.PHONY: help install dev build start lint clean

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Available targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install npm dependencies
	npm install

dev: ## Run Next.js development server
	npm run dev

build: ## Build Next.js application for production
	npm run build

start: ## Start Next.js production server
	npm start

lint: ## Run ESLint
	npm run lint

clean: ## Clean Next.js build files and dependencies
	rm -rf .next
	rm -rf out
	rm -rf node_modules
	rm -rf .turbo
	find . -type f -name "*.tsbuildinfo" -delete

setup: install ## Full setup: install dependencies

