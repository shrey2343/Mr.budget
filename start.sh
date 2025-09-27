#!/bin/bash

echo "🚀 Starting Mr.Budget Application..."
echo

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    echo "Download from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo

# Check if MongoDB is running (optional check)
echo "🔍 Checking MongoDB connection..."
if ! node -e "const mongoose = require('mongoose'); mongoose.connect('mongodb://localhost:27017/mr-budget').then(() => { console.log('✅ MongoDB connected'); process.exit(0); }).catch(() => { console.log('⚠️  MongoDB not running - please start MongoDB'); process.exit(1); });" 2>/dev/null; then
    echo "⚠️  MongoDB is not running. Please start MongoDB first."
    echo
    echo "To start MongoDB:"
    echo "1. If installed as a service: sudo systemctl start mongod"
    echo "2. If installed manually: mongod --dbpath /var/lib/mongodb"
    echo "3. Or use MongoDB Compass/Atlas"
    echo
    read -p "Press Enter to continue anyway..."
fi

echo
echo "📦 Installing dependencies if needed..."
npm run install:all

echo
echo "🚀 Starting the application..."
echo
echo "Backend will start on: http://localhost:5000"
echo "Frontend will start on: http://localhost:5173"
echo
echo "Press Ctrl+C to stop both servers"
echo

# Start both servers concurrently
cd backend && npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo
echo "✅ Both servers are starting..."
echo "🌐 Open http://localhost:5173 in your browser"
echo

# Function to cleanup on exit
cleanup() {
    echo
    echo "🛑 Stopping servers..."
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo "✅ Servers stopped"
    exit 0
}

# Set trap to cleanup on script exit
trap cleanup SIGINT SIGTERM

# Wait for both processes
wait
