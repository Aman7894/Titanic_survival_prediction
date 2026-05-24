import os
import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "titanic_model.pkl")

FEATURE_COLUMNS = ["Pclass", "Sex", "Age", "SibSp", "Parch", "Fare", "Embarked"]

app = FastAPI(title="Titanic Survival Predictor")

# Setup CORS mirroring IrisIQ frontend ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pipeline = None

def load_artifacts():
    global pipeline
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(
            f"Model file not found at {MODEL_PATH}. Run `python train.py` first."
        )
    pipeline = joblib.load(MODEL_PATH)

@app.on_event("startup")
def startup():
    load_artifacts()

class PassengerDetails(BaseModel):
    Pclass: int = Field(..., ge=1, le=3, description="Passenger Class (1, 2, 3)")
    Sex: int = Field(..., ge=0, le=1, description="Gender (0 = male, 1 = female)")
    Age: int = Field(..., ge=0, le=120, description="Age in years")
    SibSp: int = Field(..., ge=0, le=15, description="Number of siblings/spouses aboard")
    Parch: int = Field(..., ge=0, le=15, description="Number of parents/children aboard")
    Fare: int = Field(..., ge=0, le=1000, description="Ticket fare in British Pounds (£)")
    Embarked: int = Field(..., ge=0, le=2, description="Port of Embarkation (0 = Q, 1 = S, 2 = C)")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.get("/survival_classes")
def list_survival_classes():
    return {"classes": ["Did Not Survive", "Survived"]}

@app.post("/predict")
def predict_survival(data: PassengerDetails):
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Model pipeline not loaded.")

    try:
        # Build pandas DataFrame for scikit-learn pipeline matching exact features
        input_df = pd.DataFrame(
            [[
                data.Pclass,
                data.Sex,
                data.Age,
                data.SibSp,
                data.Parch,
                data.Fare,
                data.Embarked
            ]],
            columns=FEATURE_COLUMNS,
        )
        
        prediction = int(pipeline.predict(input_df)[0])
        status = "Survived" if prediction == 1 else "Did Not Survive"
        
        response = {
            "prediction": prediction,
            "status": status
        }
        
        if hasattr(pipeline, "predict_proba"):
            probabilities = pipeline.predict_proba(input_df)[0]
            confidence = float(max(probabilities))
            response["confidence"] = round(confidence, 4)
            response["probabilities"] = {
                "Did Not Survive": round(float(probabilities[0]), 4),
                "Survived": round(float(probabilities[1]), 4)
            }
            
        return response
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
