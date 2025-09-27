@echo off
echo 🚀 Starting Mr.Budget Application...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js v16 or higher.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found
echo.

REM Check if MongoDB is running (optional check)
echo 🔍 Checking MongoDB connection...
node -e "const mongoose = require('mongoose'); mongoose.connect('mongodb://localhost:27017/mr-budget').then(() => { console.log('✅ MongoDB connected'); process.exit(0); }).catch(() => { console.log('⚠️  MongoDB not running - please start MongoDB'); process.exit(1); });" 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  MongoDB is not running. Please start MongoDB first.
    echo.
    echo To start MongoDB:
    echo 1. If installed as a service: net start MongoDB
    echo 2. If installed manually: mongod --dbpath "C:\data\db"
    echo 3. Or use MongoDB Compass/Atlas
    echo.
    pause
)

echo.
echo 📦 Installing dependencies if needed...
call npm run install:all

echo.
echo 🚀 Starting the application...
echo.
echo Backend will start on: http://localhost:5000
echo Frontend will start on: http://localhost:5173
echo.
echo Press Ctrl+C to stop both servers
echo.

REM Start both servers concurrently
start "Mr.Budget Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul
start "Mr.Budget Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ Both servers are starting...
echo 🌐 Open http://localhost:5173 in your browser
echo.
pause
