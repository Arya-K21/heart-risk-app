# Heart Attack Risk Prediction System

A modern, user-friendly web interface for assessing heart health risk. Built with React, Vite, and Vanilla CSS.

## Features
- **Multi-step Assessment Flow**: Smooth, intuitive questions user interaction.
- **Medical-Grade Design**: Clean aesthetics with clear labels and calming colors.
- **Real-time Risk Visualization**: Dynamic circular risk meter.
- **Responsive**: Fully optimized for mobile and desktop.
- **API Integration**: Connects to a backend prediction service.

## Getting Started

1.  **Install Dependencies** (already done):
    ```bash
    npm install
    ```

2.  **Run Locally**:
    ```bash
    npm run dev
    ```
    Open [http://localhost:5173](http://localhost:5173) in your browser.

## Backend Integration
The app is configured to send a POST request to `http://localhost:5000/predict`.
If the backend is not available, the app gracefully falls back to a **demo simulation mode** for UI testing purposes.

### API Payload Schema
```json
{
  "age": 50,
  "sex": "male",
  "chest_pain": 1,
  "rest_bp": 120,
  "max_hr": 150,
  "exercise_angina": 0,
  "oldpeak": 0,
  "thalassemia": "normal"
}
```
