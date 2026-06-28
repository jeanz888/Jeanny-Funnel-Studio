@echo off
:: ============================================================
:: JEANNY FUNNEL STUDIO — Windows Launcher
:: Double-click this file to start the app
:: ============================================================

title Jeanny Funnel Studio
cd /d %~dp0

echo.
echo  =============================================
echo   JEANNY FUNNEL STUDIO
echo   jeannystudio.co.nz
echo  =============================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
  echo  ERROR: Node.js is not installed.
  echo  Download it from: https://nodejs.org
  echo.
  pause
  exit /b 1
)

:: Check if .env file exists
if not exist ".env" (
  echo  WARNING: No .env file found.
  echo  Copy .env.example to .env and add your API key.
  echo.
  pause
  exit /b 1
)

:: Install packages if node_modules doesn't exist
if not exist "node_modules\" (
  echo  Installing packages... (first run only)
  npm install
  if %errorlevel% neq 0 (
    echo.
    echo  ERROR: npm install failed.
    echo  Please check folder permissions or run this file from an Administrator shell.
    echo  If npm install is blocked, open a terminal and run:
    echo    cd %~dp0
    echo    npm install
    echo.
    pause
    exit /b 1
  )
  echo.
)

echo  Starting Jeanny Funnel Studio...
echo  Open your browser at: http://localhost:3000
echo.
echo  Press Ctrl+C to stop the server.
echo.

node server/index.js

pause
