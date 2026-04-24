# =============================================================================
# TRAFFIC CONGESTION PREDICTION - FLASK BACKEND API
# =============================================================================
# This file contains the Flask web server that handles API requests for traffic
# congestion predictions. It loads pre-trained machine learning models and
# provides endpoints for making predictions.
#
# Key Concepts:
# - Flask: Python web framework for building REST APIs
# - CORS: Cross-Origin Resource Sharing (allows frontend to communicate with backend)
# - joblib: Library for saving/loading Python objects (used for ML models)
# - numpy: Numerical computing library for array operations
# =============================================================================

# Import required libraries
from flask import Flask, request, jsonify  # Flask core components
from flask_cors import CORS  # Enable CORS for cross-origin requests
import numpy as np  # Numerical operations
import joblib  # Model serialization
import os  # File system operations

# =============================================================================
# FLASK APPLICATION SETUP
# =============================================================================
# Flask(__name__) creates a Flask application instance.
# __name__ is a special Python variable that represents the name of the current module.
# This helps Flask determine the root path for the application.
# =============================================================================
app = Flask(__name__)

# =============================================================================
# CORS CONFIGURATION
# =============================================================================
# CORS (Cross-Origin Resource Sharing) is a security feature that restricts
# cross-origin HTTP requests. By enabling CORS, we allow the React frontend
# (running on a different port) to make requests to this Flask backend.
# Without this, the browser would block the requests due to same-origin policy.
# =============================================================================
CORS(app)

# Load models and encoders
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, 'models')

try:
    model = joblib.load(os.path.join(MODEL_DIR, 'model.pkl'))
    scaler = joblib.load(os.path.join(MODEL_DIR, 'scaler.pkl'))
    le_weather = joblib.load(os.path.join(MODEL_DIR, 'le_weather.pkl'))
    le_road = joblib.load(os.path.join(MODEL_DIR, 'le_road.pkl'))
    le_area = joblib.load(os.path.join(MODEL_DIR, 'le_area.pkl'))
    le_target = joblib.load(os.path.join(MODEL_DIR, 'le_target.pkl'))
    print("All models loaded successfully!")
except Exception as e:
    print(f"Error loading models: {e}")

@app.route('/api/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        
        # Extract input values
        hour = data['hour']
        day_of_week = data['day_of_week']
        vehicle_count = data['vehicle_count']
        weather = data['weather']
        road_type = data['road_type']
        event_flag = data['event_flag']
        area = data['area']
        
        # Calculate derived features
        is_peak = 1 if (7 <= hour <= 10 or 16 <= hour <= 20) else 0
        is_weekend = 1 if day_of_week >= 5 else 0
        
        # Encode categorical variables
        w_enc = le_weather.transform([weather])[0]
        r_enc = le_road.transform([road_type])[0]
        a_enc = le_area.transform([area])[0]
        
        # Create feature vector
        features = np.array([[
            hour, day_of_week, vehicle_count,
            w_enc, r_enc, event_flag, a_enc, is_peak, is_weekend
        ]])
        
        # Scale features
        features_scaled = scaler.transform(features)
        
        # Make prediction
        pred_enc = model.predict(features_scaled)[0]
        pred_proba = model.predict_proba(features_scaled)[0]
        pred_label = le_target.inverse_transform([pred_enc])[0]
        confidence = max(pred_proba) * 100
        
        # Get class probabilities
        classes = le_target.classes_
        probabilities = {
            cls: float(prob) * 100 for cls, prob in zip(classes, pred_proba)
        }
        
        # Generate advice
        advice = {
            'Low': 'Roads are clear. Travel freely.',
            'Medium': 'Moderate delays. Leave 15-20 min early.',
            'High': 'Severe congestion! Use alternate route.'
        }
        
        response = {
            'prediction': pred_label,
            'confidence': round(confidence, 2),
            'probabilities': probabilities,
            'advice': advice[pred_label],
            'is_peak_hour': bool(is_peak),
            'is_weekend': bool(is_weekend)
        }
        
        return jsonify(response)
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'model_loaded': model is not None})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
