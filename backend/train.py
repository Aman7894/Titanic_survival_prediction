import os
import requests
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "titanic.csv")
MODEL_PATH = os.path.join(BASE_DIR, "titanic_model.pkl")

DATASET_URL = "https://raw.githubusercontent.com/Loi2008/Data_Science_Assignments/main/tested.csv"

FEATURE_COLUMNS = ["Pclass", "Sex", "Age", "SibSp", "Parch", "Fare", "Embarked"]
TARGET_COLUMN = "Survived"

def download_dataset():
    if os.path.exists(CSV_PATH):
        print("Dataset already exists locally.")
        return
    
    print(f"Downloading dataset from {DATASET_URL}...")
    try:
        response = requests.get(DATASET_URL, timeout=15)
        response.raise_for_status()
        with open(CSV_PATH, "wb") as f:
            f.write(response.content)
        print("Dataset downloaded successfully.")
    except Exception as e:
        raise IOError(f"Failed to download dataset: {e}")

def load_and_preprocess_data():
    df = pd.read_csv(CSV_PATH)
    print(f"Initial dataset shape: {df.shape}")
    
    # Impute missing values
    df["Age"] = df["Age"].fillna(df["Age"].mean())
    df["Fare"] = df["Fare"].fillna(df["Fare"].mean())
    df["Embarked"] = df["Embarked"].fillna("S") # Fallback to S if missing
    
    # Map categorical features to integers exactly like the original notebook
    df["Sex"] = df["Sex"].map({"female": 1, "male": 0}).astype(int)
    df["Embarked"] = df["Embarked"].map({"Q": 0, "S": 1, "C": 2}).astype(int)
    
    # Verify we have the target and features
    missing_cols = [col for col in FEATURE_COLUMNS + [TARGET_COLUMN] if col not in df.columns]
    if missing_cols:
        raise ValueError(f"Missing columns in dataset: {missing_cols}")
        
    df = df[FEATURE_COLUMNS + [TARGET_COLUMN]].copy()
    
    # Cast variables to match notebook
    df["Age"] = df["Age"].astype(int)
    df["Fare"] = df["Fare"].astype(int)
    
    return df

def main():
    download_dataset()
    df = load_and_preprocess_data()
    
    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]
    
    # Count balance
    print("\nTarget distribution:")
    print(y.value_counts().to_string())
    
    # Train-test split (test_size = 0.2, random_state = 1 matching notebook)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=1, stratify=y
    )
    
    print(f"\nTraining on {len(X_train)} rows, testing on {len(X_test)} rows...")
    
    # Standard scaling + Logistic Regression Pipeline
    pipeline = Pipeline([
        ("scaler", StandardScaler()),
        ("model", LogisticRegression(solver="liblinear", max_iter=200, random_state=1))
    ])
    
    pipeline.fit(X_train, y_train)
    
    y_pred = pipeline.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    
    print(f"\nModel accuracy on test set: {accuracy:.2%}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred, target_names=["Did Not Survive", "Survived"]))
    
    # Save the pipeline
    joblib.dump(pipeline, MODEL_PATH)
    print(f"Saved trained pipeline to: {MODEL_PATH}")

if __name__ == "__main__":
    main()
