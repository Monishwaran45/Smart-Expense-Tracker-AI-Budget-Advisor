@echo off
REM Deployment Configuration Verification Script (Windows)
REM This script verifies that all deployment files are in place

setlocal enabledelayedexpansion
set ERRORS=0

echo Verifying Deployment Configuration...
echo.

echo Checking Docker Configuration...
call :check_file "docker-compose.yml"
call :check_file "docker-compose.prod.yml"
call :check_file "server\Dockerfile"
call :check_file "server\.dockerignore"
call :check_file "ml-service\Dockerfile"
call :check_file "ml-service\.dockerignore"
echo.

echo Checking Environment Configuration...
call :check_file ".env.production.example"
call :check_file "server\.env.example"
call :check_file "client\.env.example"
call :check_file "ml-service\.env.example"
echo.

echo Checking Documentation...
call :check_file "DEPLOYMENT.md"
call :check_file "DEPLOYMENT_CHECKLIST.md"
call :check_file "DEPLOYMENT_SUMMARY.md"
call :check_file "QUICKSTART.md"
call :check_file "README.md"
echo.

echo Checking Scripts...
call :check_file "scripts\deploy.sh"
call :check_file "scripts\deploy.bat"
call :check_file "Makefile"
echo.

echo Checking CI/CD...
call :check_file ".github\workflows\ci.yml"
echo.

echo Checking Project Structure...
call :check_dir "server\src"
call :check_dir "ml-service"
call :check_dir "client\src"
call :check_dir "scripts"
echo.

REM Check if .env exists (warning, not error)
if exist ".env" (
    echo [32m✓[0m .env file exists
) else (
    echo [33m⚠[0m .env file not found (copy from .env.production.example)
)
echo.

REM Summary
if !ERRORS! EQU 0 (
    echo ========================================
    echo [32m✓ All deployment files verified![0m
    echo ========================================
    echo.
    echo Next steps:
    echo 1. Copy .env.production.example to .env
    echo 2. Configure environment variables
    echo 3. Run: docker-compose up --build
    echo 4. Review DEPLOYMENT.md for detailed instructions
) else (
    echo ========================================
    echo [31m✗ Verification failed with !ERRORS! error(s)[0m
    echo ========================================
    exit /b 1
)
goto :eof

:check_file
if exist "%~1" (
    echo [32m✓[0m %~1
) else (
    echo [31m✗[0m %~1 - MISSING
    set /a ERRORS+=1
)
goto :eof

:check_dir
if exist "%~1\" (
    echo [32m✓[0m %~1\
) else (
    echo [31m✗[0m %~1\ - MISSING
    set /a ERRORS+=1
)
goto :eof
