@echo off
title Financial RAG Backend Server
cd /d "%~dp0"
echo ========================================
echo    Financial RAG Backend Server
echo ========================================
echo.

echo [1/5] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.10+ from https://python.org
    pause
    exit /b 1
)
for /f "tokens=*" %%v in ('python --version') do echo %%v found

echo Checking virtual environment...
if exist "%~dp0venv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call "%~dp0venv\Scripts\activate.bat"
) else (
    echo WARNING: Virtual environment not found at "%~dp0venv". Running with system Python...
)

echo [2/5] Checking backend .env file...
if not exist "%~dp0backend\.env" (
    echo WARNING: backend\.env not found! Copying from .env.example...
    if exist "%~dp0backend\.env.example" (
        copy "%~dp0backend\.env.example" "%~dp0backend\.env"
        echo .env created from example. Please edit backend\.env and add your API keys.
        pause
    ) else (
        echo ERROR: Neither .env nor .env.example found in backend\
        pause
        exit /b 1
    )
) else (
    echo .env file found
)

echo [3/5] Installing backend dependencies...
echo This may take a moment on first run...
python -m pip install -r "%~dp0backend\requirements.txt" --quiet
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    echo Try running: python -m pip install -r backend\requirements.txt
    pause
    exit /b 1
)
echo Backend dependencies installed successfully

echo [4/5] Verifying key modules...
python -c "import uvicorn, fastapi, groq, PyPDF2, jwt, bcrypt, chromadb" >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: Some modules still missing. Retrying install...
    pip install fastapi uvicorn groq PyPDF2 PyJWT bcrypt chromadb sentence-transformers python-multipart python-dotenv yfinance requests beautifulsoup4
    if %errorlevel% neq 0 (
        echo ERROR: Could not install required modules
        pause
        exit /b 1
    )
)
echo All key modules verified

echo [5/5] Starting backend server...
cd /d "%~dp0backend"
echo.
echo ========================================
echo Backend running at  http://localhost:8000
echo API Docs at         http://localhost:8000/docs
echo Press Ctrl+C to stop the server
echo ========================================
echo.
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
