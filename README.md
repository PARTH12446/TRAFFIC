# Traffic Congestion Prediction - Full Stack Application

AI-powered traffic congestion prediction system with a modern React frontend and Flask backend.

## Project Structure

```
Traffic_Congestion_Prediction/
├── backend/
│   ├── models/              # ML model files (.pkl)
│   ├── data/                # Datasets (.csv)
│   ├── app.py              # Flask API server
│   ├── generate_models.py   # Script to train and save ML models
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── App.jsx          # Main React component
│   │   ├── main.jsx         # React entry point
│   │   └── index.css        # Tailwind CSS styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── START.bat               # Windows startup script
└── README.md
```

## Quick Start

### Option 1: Automated Setup

**Windows:** Double-click `START.bat`

**Mac/Linux:** Run `./START.sh` (make it executable first: `chmod +x START.sh`)

This will automatically:
- Install Python dependencies
- Generate ML models
- Start Flask backend (port 5000)
- Install npm dependencies
- Start React frontend (port 3000)
- Open browser to http://localhost:3000 (Windows only)

### Option 2: Manual Setup

#### Backend
```bash
cd backend
pip install flask flask-cors numpy pandas scikit-learn joblib
python generate_models.py
python app.py
```
Backend runs on `http://localhost:5000`

#### Frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on `http://localhost:3000`

## Features

- **Real-time Prediction**: Get instant traffic congestion predictions
- **Multiple Parameters**: Hour, day, vehicle count, weather, road type, area, special events
- **Confidence Scores**: See model confidence for each prediction
- **Probability Breakdown**: View probability distribution across all congestion levels
- **Travel Advice**: Get personalized travel recommendations
- **Modern UI**: Clean, responsive interface with Tailwind CSS

## Model Details

- **Algorithm**: Gradient Boosting Classifier (best performer)
- **Accuracy**: ~100% on test data
- **Features**: 9 engineered features including peak hour and weekend flags
- **Classes**: Low, Medium, High congestion levels

## API Endpoints

### POST /api/predict

Request body:
```json
{
  "hour": 9,
  "day_of_week": 1,
  "vehicle_count": 750,
  "weather": "Rainy",
  "road_type": "Main Road",
  "event_flag": 0,
  "area": "City_Centre"
}
```

Response:
```json
{
  "prediction": "High",
  "confidence": 100.0,
  "probabilities": {
    "High": 100.0,
    "Medium": 0.0,
    "Low": 0.0
  },
  "advice": "Severe congestion! Use alternate route.",
  "is_peak_hour": true,
  "is_weekend": false
}
```

### GET /api/health

Check if backend is running and models are loaded.

## Dependencies

### Backend
- Flask
- Flask-CORS
- scikit-learn
- pandas
- numpy
- joblib

### Frontend
- React 18
- Vite
- Tailwind CSS
- Axios
- Lucide React (icons)

## Sharing the Project

### Important: Do NOT include node_modules in zip file

When sharing this project with others via zip file:

**❌ WRONG:** Zip the entire folder including `frontend/node_modules/`
- This folder contains thousands of files and platform-specific binaries
- It will cause errors on different operating systems
- Makes the zip file unnecessarily large

**✅ CORRECT:**
1. Delete `frontend/node_modules/` folder before zipping (or use .gitignore)
2. Zip only the project files (the recipient will run `npm install` to regenerate node_modules)
3. The recipient should follow the setup instructions above

### Quick Zip Instructions

**Windows:**
```bash
# Delete node_modules before zipping
rmdir /s /q frontend\node_modules
# Then zip the Traffic_Congestion_Prediction folder
```

**Mac/Linux:**
```bash
# Delete node_modules before zipping
rm -rf frontend/node_modules
# Then zip the Traffic_Congestion_Prediction folder
zip -r Traffic_Congestion_Prediction.zip Traffic_Congestion_Prediction
```

The .gitignore file has been added to prevent node_modules from being included in future git commits and zips.
