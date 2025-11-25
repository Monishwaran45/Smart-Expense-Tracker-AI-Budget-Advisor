#!/bin/bash

# Deployment Configuration Verification Script
# This script verifies that all deployment files are in place

set -e

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo "Verifying Deployment Configuration..."
echo ""

ERRORS=0

# Function to check file exists
check_file() {
    if [ -f "$1" ]; then
        echo -e "${GREEN}✓${NC} $1"
    else
        echo -e "${RED}✗${NC} $1 - MISSING"
        ERRORS=$((ERRORS + 1))
    fi
}

# Function to check directory exists
check_dir() {
    if [ -d "$1" ]; then
        echo -e "${GREEN}✓${NC} $1/"
    else
        echo -e "${RED}✗${NC} $1/ - MISSING"
        ERRORS=$((ERRORS + 1))
    fi
}

echo "Checking Docker Configuration..."
check_file "docker-compose.yml"
check_file "docker-compose.prod.yml"
check_file "server/Dockerfile"
check_file "server/.dockerignore"
check_file "ml-service/Dockerfile"
check_file "ml-service/.dockerignore"
echo ""

echo "Checking Environment Configuration..."
check_file ".env.production.example"
check_file "server/.env.example"
check_file "client/.env.example"
check_file "ml-service/.env.example"
echo ""

echo "Checking Documentation..."
check_file "DEPLOYMENT.md"
check_file "DEPLOYMENT_CHECKLIST.md"
check_file "DEPLOYMENT_SUMMARY.md"
check_file "QUICKSTART.md"
check_file "README.md"
echo ""

echo "Checking Scripts..."
check_file "scripts/deploy.sh"
check_file "scripts/deploy.bat"
check_file "Makefile"
echo ""

echo "Checking CI/CD..."
check_file ".github/workflows/ci.yml"
echo ""

echo "Checking Project Structure..."
check_dir "server/src"
check_dir "ml-service"
check_dir "client/src"
check_dir "scripts"
echo ""

# Check if .env exists (warning, not error)
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} .env file exists"
else
    echo -e "${YELLOW}⚠${NC} .env file not found (copy from .env.production.example)"
fi
echo ""

# Summary
if [ $ERRORS -eq 0 ]; then
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}✓ All deployment files verified!${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Copy .env.production.example to .env"
    echo "2. Configure environment variables"
    echo "3. Run: docker-compose up --build"
    echo "4. Review DEPLOYMENT.md for detailed instructions"
else
    echo -e "${RED}========================================${NC}"
    echo -e "${RED}✗ Verification failed with $ERRORS error(s)${NC}"
    echo -e "${RED}========================================${NC}"
    exit 1
fi
