@echo off
title Financial RAG Frontend Server
cd /d "%~dp0"
echo ========================================
echo    Financial RAG Frontend Server
echo ========================================
echo.

echo [1/4] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js 16+ from https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('node --version') do echo Node.js %%v found

echo [2/4] Checking npm installation...
call npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: npm is not available
    echo Please reinstall Node.js from https://nodejs.org
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('npm --version') do echo npm v%%v found

echo [3/4] Checking frontend dependencies...
cd /d "%~dp0frontend"
if not exist "node_modules" (
    echo node_modules not found. Installing frontend dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install frontend dependencies
        echo Try running: cd frontend ^&^& npm install
        pause
        exit /b 1
    )
    echo Frontend dependencies installed successfully
) else (
    echo Frontend dependencies already installed
    echo Checking for missing packages...
    call npm install --prefer-offline --quiet
)

echo [4/4] Starting frontend server...
echo.
echo ========================================
echo Frontend running at http://localhost:3000
echo Backend expected at http://localhost:8000
echo Press Ctrl+C to stop the server
echo ========================================
echo.
call npm start

