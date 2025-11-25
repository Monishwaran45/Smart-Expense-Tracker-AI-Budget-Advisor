import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from typing import Dict, Optional
import hashlib
import json


# Global cache for trained models
_model_cache: Dict[str, Dict] = {}


def _generate_cache_key(monthly_df: pd.DataFrame) -> str:
    """Generate a cache key based on the data."""
    data_str = monthly_df.to_json()
    return hashlib.md5(data_str.encode()).hexdigest()


def train_model(monthly_df: pd.DataFrame) -> LinearRegression:
    """
    Train a linear regression model on monthly spending data.
    
    Args:
        monthly_df: DataFrame with 'month' and 'total' columns
        
    Returns:
        Trained LinearRegression model
    """
    # Create numeric features from month index
    X = np.arange(len(monthly_df)).reshape(-1, 1)
    y = monthly_df['total'].values
    
    model = LinearRegression()
    model.fit(X, y)
    
    return model


def predict_next_month(monthly_df: pd.DataFrame, use_cache: bool = True) -> Dict:
    """
    Predict next month's spending using linear regression.
    
    Args:
        monthly_df: DataFrame with monthly aggregated data
        use_cache: Whether to use cached model if available
        
    Returns:
        Dictionary with 'predicted_amount' and 'confidence'
    """
    cache_key = _generate_cache_key(monthly_df)
    
    # Check cache
    if use_cache and cache_key in _model_cache:
        cached_data = _model_cache[cache_key]
        model = cached_data['model']
        confidence = cached_data['confidence']
    else:
        # Train new model
        model = train_model(monthly_df)
        
        # Calculate confidence (R² score)
        X = np.arange(len(monthly_df)).reshape(-1, 1)
        y = monthly_df['total'].values
        confidence = model.score(X, y)
        
        # Cache the model
        _model_cache[cache_key] = {
            'model': model,
            'confidence': confidence
        }
    
    # Predict next month (next index)
    next_month_index = len(monthly_df)
    predicted_amount = model.predict([[next_month_index]])[0]
    
    # Ensure prediction is non-negative
    predicted_amount = max(0, predicted_amount)
    
    return {
        'predicted_amount': float(predicted_amount),
        'confidence': float(confidence)
    }


def clear_cache():
    """Clear the model cache."""
    global _model_cache
    _model_cache = {}
