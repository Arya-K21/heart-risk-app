from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import joblib
import os
import traceback

app = Flask(__name__)
CORS(app)

# --- CONFIGURATION ---
MODEL_FILE = 'model.pkl'
# ---------------------

model = None

def load_model():
    global model
    path = os.path.join(os.path.dirname(__file__), MODEL_FILE)
    if os.path.exists(path):
        try:
            model = joblib.load(path)
            print(f"Successfully loaded model from {path}")
        except Exception as e:
            print(f"Error loading model: {e}")
            model = None
    else:
        print(f"WARNING: Model file '{MODEL_FILE}' not found. Please run 'train_model.py' (requires Dataset.xlsx) or upload 'model.pkl'.")

load_model()

@app.route('/')
def home():
    return "<h1>Heart Risk API is Running</h1><p>Send POST requests to /predict</p>"

@app.route('/predict', methods=['POST'])
def predict():
    if model is None:
        load_model()
        if model is None:
            return jsonify({'error': 'Model not found. Please train or upload model.'}), 500

    data = request.json
    print("Received Payload:", data)

    try:
        # Parse inputs matching the training script's feature order
        # Features: ["age", "sex", "chest pain", "Rest BP", "Max HR", "Exercise angina", "Muscle dep after ex", "No. Blocked vessels", "thalassemia"]
        
        age = float(data.get('age', 55))
        
        # Sex: 1=Male, 0=Female (Check your encoding! Assuming 1=Male based on typical datasets)
        sex = 1 if data.get('sex') == 'male' else 0
        
        cp = float(data.get('chest_pain', 0))
        rest_bp = float(data.get('rest_bp', 120))
        max_hr = float(data.get('max_hr', 150))
        exang = float(data.get('exercise_angina', 0))
        
        # 'Muscle dep after ex' mapped from 'oldpeak'
        oldpeak = float(data.get('oldpeak', 0.0))
        
        # MEANING OF 'No. Blocked vessels' (ca): 0-3
        # The UI does not currently ask for this. We will default it to 0 (lowest risk) or use a median.
        # TODO: Add this field to the Frontend for better accuracy.
        blocked_vessels = float(data.get('blocked_vessels', 0)) 
        
        # Thalassemia Mapping
        # Script uses features["thalassemia"]. UI sends 'normal', 'fixed defect', 'reversible defect'.
        # We need to map these strings to the INTEGERS the model expects.
        # Common encoding: 1=Normal, 2=Fixed, 3=Reversible. (Verify with your LabelEncoder if possible!)
        thal_str = data.get('thalassemia', 'normal')
        if thal_str == 'fixed defect':
            thal = 2
        elif thal_str == 'reversible defect':
            thal = 3
        else:
            thal = 1 # Normal

        # Construct the final array
        features = np.array([[
            age,                # age
            sex,                # sex
            cp,                 # chest pain
            rest_bp,            # Rest BP
            max_hr,             # Max HR
            exang,              # Exercise angina
            oldpeak,            # Muscle dep after ex
            blocked_vessels,    # No. Blocked vessels
            thal                # thalassemia
        ]])
        
        print("Prediction Features:", features)

        # Prediction
        if hasattr(model, 'predict_proba'):
            # Returns [prob_class_0, prob_class_1]
            prediction_prob = model.predict_proba(features)[0][1]
            risk_percentage = int(prediction_prob * 100)
            
            if risk_percentage < 30:
                risk_level = 'Low Risk'
            elif risk_percentage < 70:
                risk_level = 'Moderate Risk'
            else:
                risk_level = 'High Risk'
                
        else:
            prediction = model.predict(features)[0]
            if prediction == 1:
                risk_level = 'High Risk'
                risk_percentage = 85
            else:
                risk_level = 'Low Risk'
                risk_percentage = 15

        return jsonify({
            'risk_level': risk_level,
            'risk_percentage': risk_percentage
        })

    except Exception as e:
        print(f"Error during prediction: {e}")
        traceback.print_exc()
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
