# Telco Customer Churn Predictor

A full-stack machine learning app that predicts whether a telecom customer is likely to leave. It uses a Logistic Regression model, a FastAPI backend and a React frontend with a neon grid theme.

## Features

- Logistic Regression model trained on the Telco Customer Churn dataset
- Class weighting to handle imbalanced data, which raised recall for churners from 0.52 to the high 0.7s
- FastAPI backend with a /predict endpoint
- React frontend with an animated churn risk gauge

## Tech Stack

- Python, pandas, scikit-learn, joblib
- FastAPI, Uvicorn
- React, Vite

## Project Structure

- LOGSITIK.ipynb: data cleaning, training and evaluation
- churn_model.pkl: saved pipeline (StandardScaler and Logistic Regression)
- columns.pkl: feature column order used in training
- main.py: FastAPI backend
- churn-frontend: React app

## Model Summary

- Dropped customerID and cleaned TotalCharges (11 empty rows removed)
- One-hot encoded categorical columns with get_dummies
- 80/20 train-test split
- Overall accuracy about 79 percent
- Top churn drivers: fiber optic internet, streaming services, short tenure and month-to-month contracts

## How to Run

1. Install backend libraries:

   pip install fastapi uvicorn scikit-learn joblib pandas

2. Start the backend from the project folder:

   uvicorn main:app --reload

3. In a second terminal, start the frontend:

   cd churn-frontend
   npm install
   npm run dev

4. Open the local address shown by Vite. The API docs are at 127.0.0.1:8000/docs.

## API Example

POST /predict with customer details as JSON. It returns:

- churn_probability: a value between 0 and 1
- will_churn: true if the probability is 0.5 or more

## Screenshot

Add a screenshot of the app here.

## Author

Your name, with your LinkedIn link.
