#!/bin/bash

# VacaySpace - Unified Server Startup Script
# Starts both Node.js (port 5000) and Flask (port 5001) servers in parallel

echo "╔═══════════════════════════════════════════════════════════╗"
echo "║          VacaySpace - Starting All Servers               ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all servers..."
    kill $NODE_PID $FLASK_PID $DJANGO_PID 2>/dev/null
    wait $NODE_PID $FLASK_PID $DJANGO_PID 2>/dev/null
    echo "✅ All servers stopped"
    exit 0
}

# Trap SIGINT and SIGTERM
trap cleanup SIGINT SIGTERM

# Start Flask server
echo "🔵 Starting Flask server (port 5001)..."
cd flask-backend && python app.py &
FLASK_PID=$!
cd ..
sleep 2
echo "   ✅ Flask started (PID: $FLASK_PID)"
echo ""

# Start Django server
echo "🟣 Starting Django server (port 5002)..."
cd django-backend && python manage.py runserver 0.0.0.0:5002 &
DJANGO_PID=$!
cd ..
sleep 2
echo "   ✅ Django started (PID: $DJANGO_PID)"
echo ""

# Start Node.js server
echo "🟢 Starting Node.js server (port 5000)..."
NODE_ENV=development tsx server/index.ts &
NODE_PID=$!
sleep 2
echo "   ✅ Node.js started (PID: $NODE_PID)"
echo ""

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🎉 All THREE servers are running!"
echo ""
echo "🟢 Node.js (Frontend + API): http://localhost:5000"
echo "🔵 Flask (Python API):       http://localhost:5001"  
echo "🟣 Django (Stats API):       http://localhost:5002"
echo ""
echo "Press Ctrl+C to stop all servers"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Wait for all processes
wait $NODE_PID $FLASK_PID $DJANGO_PID
