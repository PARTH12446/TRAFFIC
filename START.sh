#!/bin/bash

echo "========================================"
echo "Traffic Congestion Prediction App"
echo "========================================"
echo ""

cd "$(dirname "$0")"

echo "[1/5] Installing Python dependencies..."
cd backend
pip3 install flask flask-cors numpy pandas scikit-learn joblib -q
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies"
    exit 1
fi
echo "OK"
echo ""

echo "[2/5] Generating ML models..."
python3 generate_models.py
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to generate models"
    exit 1
fi
echo "OK"
echo ""

echo "[3/5] Starting Flask backend (port 5000)..."
python3 app.py &
BACKEND_PID=$!
sleep 2
echo "OK"
echo ""

echo "[4/5] Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install frontend dependencies"
    exit 1
fi
echo "OK"
echo ""

echo "[5/5] Starting React frontend (port 3000)..."
npm run dev &
FRONTEND_PID=$!
echo "OK"
echo ""

echo "========================================"
echo "SETUP COMPLETE!"
echo "========================================"
echo ""
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:3000"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Wait for both processes
wait $BACKEND_PID $FRONTEND_PID
