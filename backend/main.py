from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import pandas as pd

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

model = joblib.load("churn_model.pkl")
columns = joblib.load("columns.pkl")

@app.post("/predict")
def predict(data: dict):
    df = pd.get_dummies(pd.DataFrame([data]))
    df = df.reindex(columns=columns, fill_value=0)
    prob = model.predict_proba(df)[0][1]
    return {"churn_probability": float(prob), "will_churn": bool(prob >= 0.5)}