#!/bin/bash

# Deployment helper script for Expense Tracker application
# Usage: ./scripts/deploy.sh [command]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Functions
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Check if .env file exists
check_env() {
    if [ ! -f .env ]; then
        print_error ".env file not found!"
        print_info "Copy .env.example to .env and configure your environment variables"
        exit 1
    fi
    print_success ".env file found"
}

# Build Docker images
build_images() {
    print_info "Building Docker images..."
    
    print_info "Building backend image..."
    docker build -t expense-tracker-backend:latest ./server
    print_success "Backend image built"
    
    print_info "Building ML service image..."
    docker build -t expense-tracker-ml:latest ./ml-service
    print_success "ML service image built"
    
    print_success "All images built successfully"
}

# Start services with Docker Compose
start_dev() {
    print_info "Starting development environment..."
    check_env
    docker-compose up --build
}

# Start production services
start_prod() {
    print_info "Starting production environment..."
    check_env
    docker-compose -f docker-compose.prod.yml up -d
    print_success "Production services started"
    print_info "Backend: http://localhost:5000"
    print_info "ML Service: http://localhost:8000"
}

# Stop services
stop_services() {
    print_info "Stopping services..."
    docker-compose down
    docker-compose -f docker-compose.prod.yml down
    print_success "Services stopped"
}

# Clean up Docker resources
cleanup() {
    print_info "Cleaning up Docker resources..."
    docker-compose down -v
    docker system prune -f
    print_success "Cleanup complete"
}

# Run tests
run_tests() {
    print_info "Running tests..."
    
    print_info "Running backend tests..."
    cd server && npm test && cd ..
    print_success "Backend tests passed"
    
    print_info "Running ML service tests..."
    cd ml-service && pytest && cd ..
    print_success "ML service tests passed"
    
    print_success "All tests passed"
}

# Health check
health_check() {
    print_info "Checking service health..."
    
    # Check backend
    if curl -f http://localhost:5000/health > /dev/null 2>&1; then
        print_success "Backend is healthy"
    else
        print_error "Backend is not responding"
    fi
    
    # Check ML service
    if curl -f http://localhost:8000/health > /dev/null 2>&1; then
        print_success "ML service is healthy"
    else
        print_error "ML service is not responding"
    fi
}

# View logs
view_logs() {
    SERVICE=$1
    if [ -z "$SERVICE" ]; then
        docker-compose logs -f
    else
        docker-compose logs -f $SERVICE
    fi
}

# Generate JWT secret
generate_secret() {
    print_info "Generating JWT secret..."
    SECRET=$(openssl rand -base64 32)
    echo "JWT_SECRET=$SECRET"
    print_success "Copy this to your .env file"
}

# Show help
show_help() {
    echo "Expense Tracker Deployment Helper"
    echo ""
    echo "Usage: ./scripts/deploy.sh [command]"
    echo ""
    echo "Commands:"
    echo "  build         Build Docker images"
    echo "  dev           Start development environment"
    echo "  prod          Start production environment"
    echo "  stop          Stop all services"
    echo "  cleanup       Clean up Docker resources"
    echo "  test          Run all tests"
    echo "  health        Check service health"
    echo "  logs [svc]    View logs (optional: specify service)"
    echo "  secret        Generate JWT secret"
    echo "  help          Show this help message"
    echo ""
}

# Main script logic
case "$1" in
    build)
        build_images
        ;;
    dev)
        start_dev
        ;;
    prod)
        start_prod
        ;;
    stop)
        stop_services
        ;;
    cleanup)
        cleanup
        ;;
    test)
        run_tests
        ;;
    health)
        health_check
        ;;
    logs)
        view_logs $2
        ;;
    secret)
        generate_secret
        ;;
    help|*)
        show_help
        ;;
esac
