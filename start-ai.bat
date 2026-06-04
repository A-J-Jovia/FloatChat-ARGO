@echo off
echo Starting AI Service...
echo.

cd ai-service

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing dependencies...
pip install -q flask flask-cors

echo.
echo AI Service starting at: http://localhost:5000
echo Press Ctrl+C to stop
echo.

python app.py
