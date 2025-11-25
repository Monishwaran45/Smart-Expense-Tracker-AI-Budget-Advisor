"""
Property-based tests for ML prediction service.
"""
import pytest
from hypothesis import given, strategies as st, settings
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from preprocessor import aggregate_monthly_totals, validate_sufficient_data
from predictor import predict_next_month, train_model, clear_cache


# Strategy for generating valid expense data
@st.composite
def expense_data(draw, min_months=3, max_months=12):
    """Generate a list of expenses spanning multiple months."""
    num_months = draw(st.integers(min_value=min_months, max_value=max_months))
    
    expenses = []
    base_date = datetime(2023, 1, 1)
    
    for month_offset in range(num_months):
        # Generate 1-10 expenses per month
        num_expenses = draw(st.integers(min_value=1, max_value=10))
        
        for _ in range(num_expenses):
            # Random day in the month
            day = draw(st.integers(min_value=1, max_value=28))
            expense_date = base_date + timedelta(days=month_offset * 30 + day)
            
            expense = {
                'amount': draw(st.floats(min_value=0.01, max_value=10000.0)),
                'date': expense_date.isoformat(),
                'category': draw(st.sampled_from(['Food', 'Travel', 'Shopping', 'Entertainment']))
            }
            expenses.append(expense)
    
    return expenses


# Feature: expense-tracker-ai, Property 24: Prediction generation with sufficient data
# Validates: Requirements 7.1
@settings(max_examples=100)
@given(expenses=expense_data(min_months=3, max_months=12))
def test_prediction_generation_with_sufficient_data(expenses):
    """
    Property 24: For any user with at least three months of expense history,
    requesting a prediction should return a numeric predicted amount.
    """
    # Clear cache to ensure fresh prediction
    clear_cache()
    
    # Aggregate monthly totals
    monthly_df = aggregate_monthly_totals(expenses)
    
    # Verify we have sufficient data
    assert validate_sufficient_data(monthly_df, min_months=3), \
        "Test setup error: should have at least 3 months of data"
    
    # Generate prediction
    result = predict_next_month(monthly_df)
    
    # Property: prediction should return a numeric predicted amount
    assert 'predicted_amount' in result, "Result should contain 'predicted_amount'"
    assert isinstance(result['predicted_amount'], (int, float)), \
        "Predicted amount should be numeric"
    assert result['predicted_amount'] >= 0, \
        "Predicted amount should be non-negative"


# Feature: expense-tracker-ai, Property 25: Prediction output type
# Validates: Requirements 7.3
@settings(max_examples=100)
@given(expenses=expense_data(min_months=3, max_months=12))
def test_prediction_output_type(expenses):
    """
    Property 25: For any successful prediction request,
    the returned predicted amount should be a valid positive number.
    """
    # Clear cache to ensure fresh prediction
    clear_cache()
    
    # Aggregate monthly totals
    monthly_df = aggregate_monthly_totals(expenses)
    
    # Verify we have sufficient data
    assert validate_sufficient_data(monthly_df, min_months=3)
    
    # Generate prediction
    result = predict_next_month(monthly_df)
    
    # Property: predicted amount should be a valid positive number
    predicted_amount = result['predicted_amount']
    
    assert isinstance(predicted_amount, (int, float)), \
        "Predicted amount must be numeric type"
    assert predicted_amount >= 0, \
        "Predicted amount must be non-negative (positive or zero)"
    assert not (isinstance(predicted_amount, float) and 
                (predicted_amount != predicted_amount or  # NaN check
                 predicted_amount == float('inf') or 
                 predicted_amount == float('-inf'))), \
        "Predicted amount must be a valid finite number"


# Additional unit tests for edge cases
def test_insufficient_data_handling():
    """Test that insufficient data is properly detected."""
    # Less than 3 months of data
    expenses = [
        {'amount': 100.0, 'date': '2023-01-15', 'category': 'Food'},
        {'amount': 150.0, 'date': '2023-02-15', 'category': 'Travel'},
    ]
    
    monthly_df = aggregate_monthly_totals(expenses)
    assert not validate_sufficient_data(monthly_df, min_months=3)


def test_empty_expenses():
    """Test handling of empty expense list."""
    expenses = []
    monthly_df = aggregate_monthly_totals(expenses)
    assert len(monthly_df) == 0
    assert not validate_sufficient_data(monthly_df, min_months=3)


def test_model_caching():
    """Test that model caching works correctly."""
    clear_cache()
    
    expenses = [
        {'amount': 100.0, 'date': '2023-01-15', 'category': 'Food'},
        {'amount': 150.0, 'date': '2023-02-15', 'category': 'Travel'},
        {'amount': 200.0, 'date': '2023-03-15', 'category': 'Shopping'},
    ]
    
    monthly_df = aggregate_monthly_totals(expenses)
    
    # First prediction (should train model)
    result1 = predict_next_month(monthly_df, use_cache=True)
    
    # Second prediction (should use cache)
    result2 = predict_next_month(monthly_df, use_cache=True)
    
    # Results should be identical
    assert result1['predicted_amount'] == result2['predicted_amount']
    assert result1['confidence'] == result2['confidence']
