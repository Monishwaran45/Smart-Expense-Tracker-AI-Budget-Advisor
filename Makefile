.PHONY: help install dev prod stop clean test health logs build

# Default target
help:
	@echo "Expense Tracker - Available Commands"
	@echo ""
	@echo "  make install    - Install all dependencies"
	@echo "  make dev        - Start development environment"
	@echo "  make prod       - Start production environment"
	@echo "  make stop       - Stop all services"
	@echo "  make clean      - Clean up Docker resources"
	@echo "  make test       - Run all tests"
	@echo "  make health     - Check service health"
	@echo "  make logs       - View all service logs"
	@echo "  make build      - Build Docker images"
	@echo ""

# Install dependencies
install:
	@echo "Installing backend dependencies..."
	cd server && npm install
	@echo "Installing frontend dependencies..."
	cd client && npm install
	@echo "Installing ML service dependencies..."
	cd ml-service && pip install -r requirements.txt
	@echo "All dependencies installed!"

# Start development environment
dev:
	@echo "Starting development environment..."
	docker-compose up --build

# Start production environment
prod:
	@echo "Starting production environment..."
	docker-compose -f docker-compose.prod.yml up -d
	@echo "Services started!"
	@echo "Backend: http://localhost:5000"
	@echo "ML Service: http://localhost:8000"

# Stop all services
stop:
	@echo "Stopping services..."
	docker-compose down
	docker-compose -f docker-compose.prod.yml down
	@echo "Services stopped!"

# Clean up Docker resources
clean:
	@echo "Cleaning up Docker resources..."
	docker-compose down -v
	docker system prune -f
	@echo "Cleanup complete!"

# Run all tests
test:
	@echo "Running backend tests..."
	cd server && npm test
	@echo "Running ML service tests..."
	cd ml-service && pytest
	@echo "All tests passed!"

# Check service health
health:
	@echo "Checking service health..."
	@curl -f http://localhost:5000/health && echo "✓ Backend is healthy" || echo "✗ Backend is not responding"
	@curl -f http://localhost:8000/health && echo "✓ ML service is healthy" || echo "✗ ML service is not responding"

# View logs
logs:
	docker-compose logs -f

# Build Docker images
build:
	@echo "Building Docker images..."
	docker build -t expense-tracker-backend:latest ./server
	docker build -t expense-tracker-ml:latest ./ml-service
	@echo "Images built successfully!"

# Generate JWT secret
secret:
	@echo "Generating JWT secret..."
	@openssl rand -base64 32
	@echo ""
	@echo "Copy this value to your .env file as JWT_SECRET"
