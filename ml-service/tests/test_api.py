"""
Integration tests for the ML service API endpoints.
"""
import pytest
from fastapi.testclient import TestClient
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from main import app

client = TestClient(app)


def test_health_check():
    """Test the health check endpoint."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_predict_with_sufficient_data():
    """Test prediction endpoint with sufficient data (3+ months)."""
    request_data = {
        "user_id": "test_user_123",
        "expenses": [
            {"amount": 100.0, "date": "2023-01-15T00:00:00", "category": "Food"},
            {"amount": 150.0, "date": "2023-01-20T00:00:00", "category": "Travel"},
            {"amount": 200.0, "date": "2023-02-10T00:00:00", "category": "Shopping"},
            {"amount": 180.0, "date": "2023-02-25T00:00:00", "category": "Food"},
            {"amount": 220.0, "date": "2023-03-05T00:00:00", "category": "Entertainment"},
            {"amount": 190.0, "date": "2023-03-18T00:00:00", "category": "Bills"},
        ]
    }
    
    response = client.post("/predict", json=request_data)
    assert response.status_code == 200
    
    data = response.json()
    assert "predicted_amount" in data
    assert "confidence" in data
    assert "message" in data
    assert isinstance(data["predicted_amount"], (int, float))
    assert data["predicted_amount"] >= 0
    assert data["message"] == "Prediction generated successfully"


def test_predict_with_insufficient_data():
    """Test prediction endpoint with insufficient data (< 3 months)."""
    request_data = {
        "user_id": "test_user_456",
        "expenses": [
            {"amount": 100.0, "date": "2023-01-15T00:00:00", "category": "Food"},
            {"amount": 150.0, "date": "2023-02-10T00:00:00", "category": "Travel"},
        ]
    }
    
    response = client.post("/predict", json=request_data)
    assert response.status_code == 200
    
    data = response.json()
    assert data["predicted_amount"] == 0.0
    assert data["confidence"] == 0.0
    assert "Need at least 3 months" in data["message"]


def test_predict_with_empty_expenses():
    """Test prediction endpoint with no expenses."""
    request_data = {
        "user_id": "test_user_789",
        "expenses": []
    }
    
    response = client.post("/predict", json=request_data)
    assert response.status_code == 200
    
    data = response.json()
    assert data["predicted_amount"] == 0.0
    assert "Need at least 3 months" in data["message"]


def test_predict_with_invalid_data():
    """Test prediction endpoint with invalid expense data."""
    request_data = {
        "user_id": "test_user_invalid",
        "expenses": [
            {"amount": -100.0, "date": "2023-01-15T00:00:00", "category": "Food"},
        ]
    }
    
    response = client.post("/predict", json=request_data)
    # Should fail validation due to negative amount
    assert response.status_code == 422


def test_advice_with_overspending():
    """Test advice endpoint with overspending scenario."""
    request_data = {
        "user_id": "test_user_advice",
        "budget": 500.0,
        "expenses": [
            {"amount": 200.0, "date": "2023-01-15T00:00:00", "category": "Food"},
            {"amount": 150.0, "date": "2023-01-20T00:00:00", "category": "Travel"},
            {"amount": 100.0, "date": "2023-02-10T00:00:00", "category": "Shopping"},
            {"amount": 180.0, "date": "2023-02-25T00:00:00", "category": "Food"},
            {"amount": 120.0, "date": "2023-03-05T00:00:00", "category": "Entertainment"},
            {"amount": 90.0, "date": "2023-03-18T00:00:00", "category": "Bills"},
        ]
    }
    
    response = client.post("/advice", json=request_data)
    assert response.status_code == 200
    
    data = response.json()
    assert "suggestions" in data
    assert "top_categories" in data
    assert "category_forecasts" in data
    
    # Should have suggestions since total (840) > budget (500)
    assert isinstance(data["suggestions"], list)
    assert isinstance(data["top_categories"], list)
    assert isinstance(data["category_forecasts"], dict)
    
    # Top categories should be identified
    assert len(data["top_categories"]) > 0
    assert len(data["top_categories"]) <= 3


def test_advice_with_no_overspending():
    """Test advice endpoint when not overspending."""
    request_data = {
        "user_id": "test_user_advice_2",
        "budget": 1000.0,
        "expenses": [
            {"amount": 100.0, "date": "2023-01-15T00:00:00", "category": "Food"},
            {"amount": 150.0, "date": "2023-02-10T00:00:00", "category": "Travel"},
            {"amount": 200.0, "date": "2023-03-05T00:00:00", "category": "Shopping"},
        ]
    }
    
    response = client.post("/advice", json=request_data)
    assert response.status_code == 200
    
    data = response.json()
    # Should have no suggestions since total (450) < budget (1000)
    assert len(data["suggestions"]) == 0
    # But should still have top categories
    assert len(data["top_categories"]) > 0


def test_advice_with_empty_expenses():
    """Test advice endpoint with no expenses."""
    request_data = {
        "user_id": "test_user_advice_3",
        "budget": 500.0,
        "expenses": []
    }
    
    response = client.post("/advice", json=request_data)
    assert response.status_code == 200
    
    data = response.json()
    assert data["suggestions"] == []
    assert data["top_categories"] == []
    assert data["category_forecasts"] == {}


def test_advice_with_invalid_budget():
    """Test advice endpoint with invalid budget."""
    request_data = {
        "user_id": "test_user_advice_invalid",
        "budget": -100.0,
        "expenses": [
            {"amount": 100.0, "date": "2023-01-15T00:00:00", "category": "Food"},
        ]
    }
    
    response = client.post("/advice", json=request_data)
    # Should fail validation due to negative budget
    assert response.status_code == 422
