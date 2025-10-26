.PHONY: help be-install be-run be-test be-clean fe-install fe-start fe-build fe-test fe-clean

help: ## Show this help message
	@echo "LLM Tournament - Available Commands"
	@echo ""
	@egrep -h '\s##\s' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m  %-30s\033[0m %s\n", $$1, $$2}'

be-install: ## Install backend dependencies
	cd backend && python -m pip install -r requirements.txt

be-run: ## Run the backend server
	cd backend && python run.py

be-test: ## Run backend tests
	cd backend && python -m pytest

be-clean: ## Clean backend generated files and caches
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete 2>/dev/null || true
	find . -type f -name "*.pyo" -delete 2>/dev/null || true
	find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
	rm -f backend/tournament.db 2>/dev/null || true
	@echo "Backend cleaned up!"

fe-install: ## Install frontend dependencies
	cd frontend && npm install

fe-start: ## Run the frontend development server
	cd frontend && npm start

fe-build: ## Build frontend for production
	cd frontend && npm run build

fe-test: ## Run frontend tests
	cd frontend && npm test

fe-clean: ## Clean frontend build and caches
	rm -rf frontend/build 2>/dev/null || true
	rm -rf frontend/.cache 2>/dev/null || true
	@echo "Frontend cleaned up!"
