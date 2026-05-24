# TitanicIQ — Titanic Survival Predictor

AI-powered full-stack application for predicting Titanic passenger survival probabilities based on demographic and journey characteristics.

## Quick start

### Backend

```powershell
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Run the training script to download the dataset (`titanic.csv`) and train the model, then start the FastAPI server:

```powershell
python train.py
uvicorn main:app --host 127.0.0.1 --port 8001
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

- Frontend: http://localhost:5173  
- API: http://127.0.0.1:8001  
- API docs: http://127.0.0.1:8001/docs  

## Project layout

```
titanic_ML_project/
├── backend/            # Training script, FastAPI, dataset, saved models
├── frontend/           # React + Vite web app
└── titanic-survival-prediction Task 3 Machine Learning.ipynb
```

## Tech stack

**Backend:** Python · FastAPI · Uvicorn · scikit-learn · pandas · joblib · requests  

**Frontend:** React · Vite · CSS3  

## Dataset

The application automatically downloads a consolidated version of the Titanic dataset (`tested.csv` containing 418 rows and the target `Survived` label) to `backend/titanic.csv` upon running `python train.py`.

The model expects the following features:
- **Pclass**: Ticket class (1 = 1st, 2 = 2nd, 3 = 3rd)
- **Sex**: Passenger gender (mapped to 0 = male, 1 = female)
- **Age**: Passenger age in years
- **SibSp**: Number of siblings or spouses aboard
- **Parch**: Number of parents or children aboard
- **Fare**: Passenger ticket fare in £
- **Embarked**: Port of embarkation (mapped to 0 = Queenstown, 1 = Southampton, 2 = Cherbourg)
