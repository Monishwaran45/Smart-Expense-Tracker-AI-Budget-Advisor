"""
AI Advisor module for generating budget optimization suggestions.
"""
from typing import List, Dict, Tuple
import pandas as pd
from collections import defaultdict
from datetime import datetime
from predictor import predict_next_month
from preprocessor import aggregate_monthly_totals


def identify_top_categories(expenses: List[Dict], top_n: int = 3) -> List[Tuple[str, float]]:
    """
    Identify the top N spending categories by total amount.
    
    Args:
        expenses: List of expense dictionaries with 'amount' and 'category' fields
        top_n: Number of top categories to return (default: 3)
        
    Returns:
        List of tuples (category, total_amount) sorted by amount descending
    """
    if not expenses:
        return []
    
    # Aggregate by category
    category_totals = defaultdict(float)
    for expense in expenses:
        category_totals[expense['category']] += expense['amount']
    
    # Sort by amount descending and take top N
    sorted_categories = sorted(
        category_totals.items(),
        key=lambda x: x[1],
        reverse=True
    )
    
    return sorted_categories[:top_n]


def detect_overspending(current_spending: float, budget: float, predicted_spending: float = None) -> Dict:
    """
    Detect if user is overspending or predicted to overspend.
    
    Args:
        current_spending: Current month's total spending
        budget: Monthly budget amount
        predicted_spending: Predicted spending for the month (optional)
        
    Returns:
        Dictionary with overspending status and details
    """
    result = {
        'is_overspending': False,
        'is_predicted_overspending': False,
        'current_overage': 0.0,
        'predicted_overage': 0.0,
        'warning_level': 'none'  # none, warning, critical
    }
    
    # Check current spending
    if current_spending > budget:
        result['is_overspending'] = True
        result['current_overage'] = current_spending - budget
        result['warning_level'] = 'critical'
    elif current_spending >= budget * 0.8:
        result['warning_level'] = 'warning'
    
    # Check predicted spending
    if predicted_spending is not None and predicted_spending > budget:
        result['is_predicted_overspending'] = True
        result['predicted_overage'] = predicted_spending - budget
        if result['warning_level'] == 'none':
            result['warning_level'] = 'warning'
    
    return result


def calculate_reduction_percentage(category_spending: float, total_overage: float, 
                                   total_spending: float) -> float:
    """
    Calculate the percentage reduction needed for a category.
    
    The reduction is proportional to the category's share of total spending.
    
    Args:
        category_spending: Amount spent in this category
        total_overage: Total amount over budget
        total_spending: Total spending across all categories
        
    Returns:
        Percentage reduction needed (0-100)
    """
    if total_spending == 0 or category_spending == 0:
        return 0.0
    
    # Calculate category's proportion of total spending
    category_proportion = category_spending / total_spending
    
    # Calculate reduction amount for this category
    category_reduction = total_overage * category_proportion
    
    # Calculate percentage of category spending to reduce
    reduction_percentage = (category_reduction / category_spending) * 100
    
    return min(reduction_percentage, 100.0)  # Cap at 100%


def generate_reduction_suggestions(expenses: List[Dict], budget: float, 
                                   predicted_spending: float = None) -> List[Dict]:
    """
    Generate specific reduction suggestions for high-spending categories.
    
    Args:
        expenses: List of expense dictionaries
        budget: Monthly budget amount
        predicted_spending: Predicted spending amount (optional)
        
    Returns:
        List of suggestion dictionaries with category, amount, reduction, and percentage
    """
    if not expenses:
        return []
    
    # Calculate total spending
    total_spending = sum(expense['amount'] for expense in expenses)
    
    # Determine overage amount
    overage = 0.0
    if predicted_spending is not None and predicted_spending > budget:
        overage = predicted_spending - budget
    elif total_spending > budget:
        overage = total_spending - budget
    
    # If no overage, no suggestions needed
    if overage <= 0:
        return []
    
    # Get top 3 categories
    top_categories = identify_top_categories(expenses, top_n=3)
    
    suggestions = []
    for category, category_spending in top_categories:
        # Calculate reduction percentage
        reduction_pct = calculate_reduction_percentage(
            category_spending, overage, total_spending
        )
        
        # Calculate reduction amount
        reduction_amount = (reduction_pct / 100) * category_spending
        
        suggestion = {
            'category': category,
            'current_spending': float(category_spending),
            'suggested_reduction': float(reduction_amount),
            'percentage': float(reduction_pct),
            'message': f"Reduce {category} spending by ${reduction_amount:.2f} ({reduction_pct:.1f}%)"
        }
        suggestions.append(suggestion)
    
    return suggestions


def predict_category_spending(expenses: List[Dict], categories: List[str]) -> Dict[str, float]:
    """
    Predict next month's spending for each category individually.
    
    Args:
        expenses: List of expense dictionaries
        categories: List of category names to predict
        
    Returns:
        Dictionary mapping category names to predicted amounts
    """
    predictions = {}
    
    for category in categories:
        # Filter expenses for this category
        category_expenses = [
            exp for exp in expenses if exp['category'] == category
        ]
        
        if not category_expenses:
            predictions[category] = 0.0
            continue
        
        # Aggregate monthly totals for this category
        monthly_df = aggregate_monthly_totals(category_expenses)
        
        # Need at least 3 months for prediction
        if len(monthly_df) < 3:
            # Use average if insufficient data
            predictions[category] = monthly_df['total'].mean() if len(monthly_df) > 0 else 0.0
        else:
            # Generate prediction
            result = predict_next_month(monthly_df)
            predictions[category] = result['predicted_amount']
    
    return predictions


def generate_advice(expenses: List[Dict], budget: float) -> Dict:
    """
    Generate comprehensive budget advice including predictions and suggestions.
    
    Args:
        expenses: List of expense dictionaries
        budget: Monthly budget amount
        
    Returns:
        Dictionary with suggestions, top_categories, and category_forecasts
    """
    if not expenses:
        return {
            'suggestions': [],
            'top_categories': [],
            'category_forecasts': {}
        }
    
    # Calculate current spending
    current_spending = sum(expense['amount'] for expense in expenses)
    
    # Get overall prediction
    monthly_df = aggregate_monthly_totals(expenses)
    predicted_spending = None
    if len(monthly_df) >= 3:
        prediction_result = predict_next_month(monthly_df)
        predicted_spending = prediction_result['predicted_amount']
    
    # Identify top categories
    top_categories = identify_top_categories(expenses, top_n=3)
    top_category_names = [cat[0] for cat in top_categories]
    
    # Generate reduction suggestions
    suggestions = generate_reduction_suggestions(expenses, budget, predicted_spending)
    
    # Predict category-wise spending
    all_categories = list(set(expense['category'] for expense in expenses))
    category_forecasts = predict_category_spending(expenses, all_categories)
    
    return {
        'suggestions': suggestions,
        'top_categories': top_category_names,
        'category_forecasts': category_forecasts
    }
