from pydantic import BaseModel, Field
from typing import List, Dict
from datetime import datetime


class ExpenseData(BaseModel):
    amount: float = Field(..., gt=0)
    category: str
    date: str  # ISO format date string


class PredictionRequest(BaseModel):
    user_id: str
    expenses: List[ExpenseData]


class PredictionResponse(BaseModel):
    predicted_amount: float
    confidence: float
    message: str


class AdviceRequest(BaseModel):
    user_id: str
    budget: float = Field(..., gt=0)
    expenses: List[ExpenseData]


class Suggestion(BaseModel):
    category: str
    current_spending: float
    suggested_reduction: float
    percentage: float
    message: str


class AdviceResponse(BaseModel):
    suggestions: List[Suggestion]
    top_categories: List[str]
    category_forecasts: Dict[str, float]
