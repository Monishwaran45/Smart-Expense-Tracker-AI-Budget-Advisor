from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import os
from dotenv import load_dotenv

from schemas import PredictionRequest, PredictionResponse, AdviceRequest, AdviceResponse
from preprocessor import aggregate_monthly_totals, validate_sufficient_data
from predictor import predict_next_month
from advisor import generate_advice

load_dotenv()

app = FastAPI(title="Expense Tracker ML Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok", "message": "ML Service is running"}


@app.post("/predict", response_model=PredictionResponse)
async def predict_spending(request: PredictionRequest):
    """
    Predict next month's spending based on historical expense data.
    
    Requires at least 3 months of expense history.
    """
    try:
        # Convert expenses to list of dicts
        expenses_data = [
            {
                'amount': expense.amount,
                'date': expense.date,
                'category': expense.category
            }
            for expense in request.expenses
        ]
        
        # Aggregate monthly totals
        monthly_df = aggregate_monthly_totals(expenses_data)
        
        # Validate sufficient data
        if not validate_sufficient_data(monthly_df, min_months=3):
            return PredictionResponse(
                predicted_amount=0.0,
                confidence=0.0,
                message="Need at least 3 months of data for predictions"
            )
        
        # Generate prediction
        prediction_result = predict_next_month(monthly_df)
        
        return PredictionResponse(
            predicted_amount=prediction_result['predicted_amount'],
            confidence=prediction_result['confidence'],
            message="Prediction generated successfully"
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating prediction: {str(e)}"
        )


@app.post("/advice", response_model=AdviceResponse)
async def get_budget_advice(request: AdviceRequest):
    """
    Generate personalized budget optimization suggestions.
    
    Analyzes spending patterns and provides recommendations for reducing expenses.
    """
    try:
        # Convert expenses to list of dicts
        expenses_data = [
            {
                'amount': expense.amount,
                'date': expense.date,
                'category': expense.category
            }
            for expense in request.expenses
        ]
        
        # Generate advice
        advice = generate_advice(expenses_data, request.budget)
        
        return AdviceResponse(
            suggestions=advice['suggestions'],
            top_categories=advice['top_categories'],
            category_forecasts=advice['category_forecasts']
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error generating advice: {str(e)}"
        )


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
