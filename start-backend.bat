@echo off
echo Starting Backend Service...
echo.

cd backend

echo Checking Java...
where java >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Java not found! Please install Java 17+
    pause
    exit /b 1
)

echo.
echo Backend starting at: http://localhost:8080/api
echo Press Ctrl+C to stop
echo.

call mvnw.cmd spring-boot:run
