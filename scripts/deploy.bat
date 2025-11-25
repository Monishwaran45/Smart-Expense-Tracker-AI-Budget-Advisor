@echo off
REM Deployment helper script for Expense Tracker application (Windows)
REM Usage: scripts\deploy.bat [command]

setlocal enabledelayedexpansion

if "%1"=="" goto help
if "%1"=="help" goto help
if "%1"=="build" goto build
if "%1"=="dev" goto dev
if "%1"=="prod" goto prod
if "%1"=="stop" goto stop
if "%1"=="cleanup" goto cleanup
if "%1"=="test" goto test
if "%1"=="health" goto health
if "%1"=="logs" goto logs
if "%1"=="secret" goto secret
goto help

:build
echo Building Docker images...
echo Building backend image...
docker build -t expense-tracker-backend:latest ./server
if errorlevel 1 goto error
echo Backend image built successfully

echo Building ML service image...
docker build -t expense-tracker-ml:latest ./ml-service
if errorlevel 1 goto error
echo ML service image built successfully

echo All images built successfully
goto end

:dev
echo Starting development environment...
if not exist .env (
    echo Error: .env file not found!
    echo Copy .env.example to .env and configure your environment variables
    goto error
)
docker-compose up --build
goto end

:prod
echo Starting production environment...
if not exist .env (
    echo Error: .env file not found!
    echo Copy .env.example to .env and configure your environment variables
    goto error
)
docker-compose -f docker-compose.prod.yml up -d
echo Production services started
echo Backend: http://localhost:5000
echo ML Service: http://localhost:8000
goto end

:stop
echo Stopping services...
docker-compose down
docker-compose -f docker-compose.prod.yml down
echo Services stopped
goto end

:cleanup
echo Cleaning up Docker resources...
docker-compose down -v
docker system prune -f
echo Cleanup complete
goto end

:test
echo Running tests...

echo Running backend tests...
cd server
call npm test
if errorlevel 1 goto error
cd ..
echo Backend tests passed

echo Running ML service tests...
cd ml-service
call pytest
if errorlevel 1 goto error
cd ..
echo ML service tests passed

echo All tests passed
goto end

:health
echo Checking service health...

curl -f http://localhost:5000/health >nul 2>&1
if errorlevel 1 (
    echo Backend is not responding
) else (
    echo Backend is healthy
)

curl -f http://localhost:8000/health >nul 2>&1
if errorlevel 1 (
    echo ML service is not responding
) else (
    echo ML service is healthy
)
goto end

:logs
if "%2"=="" (
    docker-compose logs -f
) else (
    docker-compose logs -f %2
)
goto end

:secret
echo Generating JWT secret...
echo Use this command in PowerShell to generate a secret:
echo [Convert]::ToBase64String((1..32 ^| ForEach-Object { Get-Random -Maximum 256 }))
echo.
echo Or use an online generator: https://generate-secret.vercel.app/32
goto end

:help
echo Expense Tracker Deployment Helper (Windows)
echo.
echo Usage: scripts\deploy.bat [command]
echo.
echo Commands:
echo   build         Build Docker images
echo   dev           Start development environment
echo   prod          Start production environment
echo   stop          Stop all services
echo   cleanup       Clean up Docker resources
echo   test          Run all tests
echo   health        Check service health
echo   logs [svc]    View logs (optional: specify service)
echo   secret        Generate JWT secret
echo   help          Show this help message
echo.
goto end

:error
echo.
echo An error occurred!
exit /b 1

:end
endlocal
