import pandas as pd
import numpy as np
import joblib
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

def train():
    dataset_path = os.path.join(os.path.dirname(__file__), "Dataset.xlsx")
    
    if not os.path.exists(dataset_path):
        print(f"❌ Error: '{dataset_path}' not found.")
        print("Please upload your 'Dataset.xlsx' file to the 'backend' folder so I can train the model.")
        return

    print("Loading dataset...")
    df = pd.read_excel(dataset_path)

    # Defined features from your script
    features = [
        "age",
        "sex",
        "chest pain",
        "Rest BP",
        "Max HR",
        "Exercise angina",
        "Muscle dep after ex",
        "No. Blocked vessels",
        "thalassemia"
    ]
    target = "target"

    # Data Cleaning & Imputation
    X = df[features].copy()
    y = df[target]

    numeric_cols = X.select_dtypes(include=np.number).columns
    categorical_cols = X.select_dtypes(include='object').columns

    for col in numeric_cols:
        X[col] = X[col].fillna(X[col].mean())

    for col in categorical_cols:
        X[col] = X[col].fillna(X[col].mode()[0])

    # Encoding
    le = LabelEncoder()
    for col in categorical_cols:
        X[col] = le.fit_transform(X[col])

    # Splitting
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Scaling (Note: Random Forest doesn't strictly need scaling, but it's good practice if we swap models)
    # However, your original script used raw X_train for RF. I will stick to that to match your notebook.
    
    print("Training Random Forest Model...")
    rf_model = RandomForestClassifier(n_estimators=200, random_state=42)
    rf_model.fit(X_train, y_train)

    # Evaluate
    y_pred = rf_model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"✅ Model Trained! Accuracy: {acc:.2f}")

    # Save
    model_path = os.path.join(os.path.dirname(__file__), "model.pkl")
    joblib.dump(rf_model, model_path)
    print(f"Saved model to {model_path}")

if __name__ == "__main__":
    train()
