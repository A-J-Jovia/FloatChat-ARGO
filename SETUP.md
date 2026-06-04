# Simplified Setup Guide

## Quick Start (3 Steps)

### Step 1: Setup Environment
```bash
# Copy environment file
copy .env.example .env
```

### Step 2: Install & Run Frontend
```bash
# Install dependencies
npm install

# Start frontend
npm run dev
```
Frontend runs at: http://localhost:5173

### Step 3: Run with Mock Data (No Backend/AI Needed)
The app now runs with mock data - no database or AI service required!

---

## Optional: Full Stack Setup

### Backend (Optional)
```bash
cd backend
mvnw.cmd spring-boot:run
```
Backend runs at: http://localhost:8080

### AI Service (Optional)
```bash
cd ai-service
python -m venv venv
venv\Scripts\activate
pip install flask flask-cors numpy pandas scikit-learn
python app.py
```
AI service runs at: http://localhost:5000

---

## Default Login Credentials

**Student Account:**
- Email: student@test.com
- Password: student123

**Admin Account:**
- Email: admin@test.com
- Password: admin123

---

## Troubleshooting

**Port already in use?**
- Frontend: Change port in vite.config.ts
- Backend: Change port in backend/src/main/resources/application.yml

**Dependencies failing?**
- Delete node_modules and package-lock.json
- Run: npm install --legacy-peer-deps
