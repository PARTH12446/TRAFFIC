@echo off
echo ========================================
echo Traffic Congestion Prediction App
echo ========================================
echo.

cd /d "%~dp0"

echo [1/5] Installing Python dependencies...
cd backend
pip install flask flask-cors numpy pandas scikit-learn joblib -q
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo OK
echo.

echo [2/5] Generating ML models...
python generate_models.py
if errorlevel 1 (
    echo ERROR: Failed to generate models
    pause
    exit /b 1
)
echo OK
echo.

echo [3/5] Starting Flask backend (port 5000)...
start "Backend Server" cmd /k "python app.py"
timeout /t 2 /nobreak >nul
echo OK
echo.

echo [4/5] Installing frontend dependencies...
cd ..\frontend
call npm install
if errorlevel 1 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)
echo OK
echo.

echo [5/5] Starting React frontend (port 3000)...
start "Frontend Server" cmd /k "npm run dev"
echo OK
echo.

echo ========================================
echo SETUP COMPLETE!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to open the application...
pause >nul
start http://localhost:3000
