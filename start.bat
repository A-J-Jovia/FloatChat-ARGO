@echo off
echo ========================================
echo  Smart Student ERP - Quick Start
echo ========================================
echo.

echo [1/3] Checking Node.js...
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js not found! Please install Node.js 20+
    pause
    exit /b 1
)
node --version

echo.
echo [2/3] Installing dependencies...
call npm install

echo.
echo [3/3] Starting application...
echo.
echo Frontend will open at: http://localhost:5173
echo.
echo Default Login:
echo   Student: student@test.com / student123
echo   Admin: admin@test.com / admin123
echo.
echo Press Ctrl+C to stop
echo.

call npm run dev
