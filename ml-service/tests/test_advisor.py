"""
Property-based tests for AI advisor service.
"""
import pytest
from hypothesis import given, strategies as st, settings, assume
from datetime import datetime, timedelta
import sys
import os

# Add parent directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from advisor import (
    identify_top_categories,
    detect_overspending,
    calculate_reduction_percentage,
    generate_reduction_suggestions,
    predict_category_spending,
    generate_advice
)


# Strategy for generating valid expense data
@st.composite
def expense_list(draw, min_expenses=1, max_expenses=100, categories=None):
    """Generate a list of expenses."""
    if categories is None:
        categories = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Other']
    
    num_expenses = draw(st.integers(min_value=min_expenses, max_value=max_expenses))
    expenses = []
    
    base_date = datetime(2023, 1, 1)
    
    for i in range(num_expenses):
        expense = {
            'amount': draw(st.floats(min_value=0.01, max_value=10000.0)),
            'category': draw(st.sampled_from(categories)),
            'date': (base_date + timedelta(days=draw(st.integers(min_value=0, max_value=365)))).isoformat()
        }
        expenses.append(expense)
    
    return expenses


@st.composite
def expense_list_multi_month(draw, min_months=3, max_months=12, categories=None):
    """Generate expenses spanning multiple months."""
    if categories is None:
        categories = ['Food', 'Travel', 'Shopping', 'Entertainment', 'Bills', 'Healthcare', 'Education', 'Other']
    
    num_months = draw(st.integers(min_value=min_months, max_value=max_months))
    expenses = []
    
    base_date = datetime(2023, 1, 1)
    
    for month_offset in range(num_months):
        # Generate 1-10 expenses per month
        num_expenses = draw(st.integers(min_value=1, max_value=10))
        
        for _ in range(num_expenses):
            day = draw(st.integers(min_value=1, max_value=28))
            expense_date = base_date + timedelta(days=month_offset * 30 + day)
            
            expense = {
                'amount': draw(st.floats(min_value=0.01, max_value=10000.0)),
                'category': draw(st.sampled_from(categories)),
                'date': expense_date.isoformat()
            }
            expenses.append(expense)
    
    return expenses


# Feature: expense-tracker-ai, Property 29: Top categories identification
# Validates: Requirements 9.1
@settings(max_examples=100)
@given(expenses=expense_list(min_expenses=3, max_expenses=50))
def test_top_categories_identification(expenses):
    """
    Property 29: For any set of expenses across multiple categories,
    the identified top three categories should be the three with the highest
    total spending amounts in descending order.
    """
    # Get top 3 categories
    top_categories = identify_top_categories(expenses, top_n=3)
    
    # Property 1: Should return at most 3 categories
    assert len(top_categories) <= 3, "Should return at most 3 categories"
    
    # Property 2: Each item should be a tuple of (category, amount)
    for item in top_categories:
        assert isinstance(item, tuple), "Each item should be a tuple"
        assert len(item) == 2, "Each tuple should have 2 elements"
        assert isinstance(item[0], str), "Category should be a string"
        assert isinstance(item[1], (int, float)), "Amount should be numeric"
        assert item[1] > 0, "Amount should be positive"
    
    # Property 3: Should be sorted in descending order by amount
    for i in range(len(top_categories) - 1):
        assert top_categories[i][1] >= top_categories[i + 1][1], \
            "Categories should be sorted by amount descending"
    
    # Property 4: Verify these are actually the top categories
    # Calculate all category totals manually
    category_totals = {}
    for expense in expenses:
        cat = expense['category']
        category_totals[cat] = category_totals.get(cat, 0) + expense['amount']
    
    # Sort all categories by total
    all_sorted = sorted(category_totals.items(), key=lambda x: x[1], reverse=True)
    
    # Top N from function should match top N from manual calculation
    expected_top = all_sorted[:3]
    assert len(top_categories) == len(expected_top), \
        "Should return correct number of top categories"
    
    for i, (cat, amt) in enumerate(top_categories):
        assert cat == expected_top[i][0], \
            f"Category at position {i} should be {expected_top[i][0]}, got {cat}"
        assert abs(amt - expected_top[i][1]) < 0.01, \
            f"Amount for {cat} should be {expected_top[i][1]}, got {amt}"


# Feature: expense-tracker-ai, Property 30: Reduction suggestions for high spenders
# Validates: Requirements 9.2
@settings(max_examples=100)
@given(
    expenses=expense_list(min_expenses=5, max_expenses=50),
    budget=st.floats(min_value=100.0, max_value=5000.0)
)
def test_reduction_suggestions_for_high_spenders(expenses, budget):
    """
    Property 30: For any overspending scenario, suggestions should be generated
    for categories in the top three spending list.
    """
    total_spending = sum(exp['amount'] for exp in expenses)
    
    # Only test when there's overspending
    assume(total_spending > budget)
    
    # Generate suggestions
    suggestions = generate_reduction_suggestions(expenses, budget)
    
    # Get top 3 categories
    top_categories = identify_top_categories(expenses, top_n=3)
    top_category_names = [cat[0] for cat in top_categories]
    
    # Property: All suggestions should be for top categories
    for suggestion in suggestions:
        assert suggestion['category'] in top_category_names, \
            f"Suggestion category {suggestion['category']} should be in top categories {top_category_names}"
    
    # Property: Should have suggestions (since we're overspending)
    assert len(suggestions) > 0, "Should have suggestions when overspending"
    
    # Property: Number of suggestions should not exceed number of top categories
    assert len(suggestions) <= len(top_category_names), \
        "Should not have more suggestions than top categories"


# Feature: expense-tracker-ai, Property 31: Percentage reduction calculation
# Validates: Requirements 9.3
@settings(max_examples=100)
@given(
    category_spending=st.floats(min_value=100.0, max_value=10000.0),
    total_overage=st.floats(min_value=10.0, max_value=5000.0),
    total_spending=st.floats(min_value=200.0, max_value=20000.0)
)
def test_percentage_reduction_calculation(category_spending, total_overage, total_spending):
    """
    Property 31: For any category with spending amount S, budget B, and overage O,
    the suggested percentage reduction should be calculated correctly based on
    the category's proportion of total spending.
    """
    # Ensure category spending doesn't exceed total spending
    assume(category_spending <= total_spending)
    
    # Calculate reduction percentage
    reduction_pct = calculate_reduction_percentage(
        category_spending, total_overage, total_spending
    )
    
    # Property 1: Percentage should be between 0 and 100
    assert 0 <= reduction_pct <= 100, \
        f"Reduction percentage should be between 0 and 100, got {reduction_pct}"
    
    # Property 2: Verify the calculation is correct
    expected_proportion = category_spending / total_spending
    expected_reduction_amount = total_overage * expected_proportion
    expected_percentage = (expected_reduction_amount / category_spending) * 100
    expected_percentage = min(expected_percentage, 100.0)
    
    assert abs(reduction_pct - expected_percentage) < 0.01, \
        f"Reduction percentage should be {expected_percentage}, got {reduction_pct}"
    
    # Property 3: If category spending equals total spending, reduction should equal overage percentage
    if abs(category_spending - total_spending) < 0.01:
        expected_pct = min((total_overage / total_spending) * 100, 100.0)
        assert abs(reduction_pct - expected_pct) < 0.01, \
            "When category equals total, reduction should be overage/total * 100"


# Feature: expense-tracker-ai, Property 32: Suggestion completeness
# Validates: Requirements 9.4
@settings(max_examples=100)
@given(
    expenses=expense_list(min_expenses=5, max_expenses=50),
    budget=st.floats(min_value=100.0, max_value=5000.0)
)
def test_suggestion_completeness(expenses, budget):
    """
    Property 32: For any generated suggestion, it should include the category name,
    current spending amount, suggested reduction amount, and percentage.
    """
    total_spending = sum(exp['amount'] for exp in expenses)
    
    # Only test when there's overspending
    assume(total_spending > budget)
    
    # Generate suggestions
    suggestions = generate_reduction_suggestions(expenses, budget)
    
    # Property: Each suggestion should have all required fields
    for suggestion in suggestions:
        assert 'category' in suggestion, "Suggestion should have 'category' field"
        assert 'current_spending' in suggestion, "Suggestion should have 'current_spending' field"
        assert 'suggested_reduction' in suggestion, "Suggestion should have 'suggested_reduction' field"
        assert 'percentage' in suggestion, "Suggestion should have 'percentage' field"
        assert 'message' in suggestion, "Suggestion should have 'message' field"
        
        # Verify types
        assert isinstance(suggestion['category'], str), "Category should be a string"
        assert isinstance(suggestion['current_spending'], (int, float)), \
            "Current spending should be numeric"
        assert isinstance(suggestion['suggested_reduction'], (int, float)), \
            "Suggested reduction should be numeric"
        assert isinstance(suggestion['percentage'], (int, float)), \
            "Percentage should be numeric"
        assert isinstance(suggestion['message'], str), "Message should be a string"
        
        # Verify values are reasonable
        assert suggestion['current_spending'] > 0, "Current spending should be positive"
        assert suggestion['suggested_reduction'] >= 0, "Suggested reduction should be non-negative"
        assert 0 <= suggestion['percentage'] <= 100, "Percentage should be between 0 and 100"


# Feature: expense-tracker-ai, Property 33: Category forecast coverage
# Validates: Requirements 9.5
@settings(max_examples=100)
@given(expenses=expense_list_multi_month(min_months=3, max_months=12))
def test_category_forecast_coverage(expenses):
    """
    Property 33: For any forecast request, predictions should be generated
    for each of the predefined expense categories present in the data.
    """
    # Get unique categories from expenses
    unique_categories = list(set(exp['category'] for exp in expenses))
    
    # Generate category forecasts
    forecasts = predict_category_spending(expenses, unique_categories)
    
    # Property 1: Should have a forecast for each requested category
    assert len(forecasts) == len(unique_categories), \
        f"Should have forecast for all {len(unique_categories)} categories, got {len(forecasts)}"
    
    # Property 2: Each category should be in the forecast
    for category in unique_categories:
        assert category in forecasts, \
            f"Category {category} should be in forecasts"
    
    # Property 3: Each forecast should be a non-negative number
    for category, forecast in forecasts.items():
        assert isinstance(forecast, (int, float)), \
            f"Forecast for {category} should be numeric"
        assert forecast >= 0, \
            f"Forecast for {category} should be non-negative, got {forecast}"


# Additional unit tests for edge cases
def test_empty_expenses_top_categories():
    """Test top categories with empty expense list."""
    result = identify_top_categories([])
    assert result == [], "Should return empty list for empty expenses"


def test_fewer_than_three_categories():
    """Test top categories when there are fewer than 3 categories."""
    expenses = [
        {'amount': 100.0, 'category': 'Food', 'date': '2023-01-15'},
        {'amount': 50.0, 'category': 'Food', 'date': '2023-01-20'},
        {'amount': 200.0, 'category': 'Travel', 'date': '2023-01-25'},
    ]
    
    result = identify_top_categories(expenses, top_n=3)
    assert len(result) == 2, "Should return only 2 categories when only 2 exist"
    assert result[0][0] == 'Travel', "Travel should be first (200)"
    assert result[1][0] == 'Food', "Food should be second (150)"


def test_no_overspending_no_suggestions():
    """Test that no suggestions are generated when not overspending."""
    expenses = [
        {'amount': 100.0, 'category': 'Food', 'date': '2023-01-15'},
        {'amount': 50.0, 'category': 'Travel', 'date': '2023-01-20'},
    ]
    budget = 200.0
    
    suggestions = generate_reduction_suggestions(expenses, budget)
    assert len(suggestions) == 0, "Should have no suggestions when not overspending"


def test_generate_advice_structure():
    """Test that generate_advice returns the correct structure."""
    expenses = [
        {'amount': 100.0, 'category': 'Food', 'date': '2023-01-15'},
        {'amount': 150.0, 'category': 'Travel', 'date': '2023-02-15'},
        {'amount': 200.0, 'category': 'Shopping', 'date': '2023-03-15'},
        {'amount': 180.0, 'category': 'Food', 'date': '2023-04-15'},
    ]
    budget = 300.0
    
    advice = generate_advice(expenses, budget)
    
    assert 'suggestions' in advice
    assert 'top_categories' in advice
    assert 'category_forecasts' in advice
    assert isinstance(advice['suggestions'], list)
    assert isinstance(advice['top_categories'], list)
    assert isinstance(advice['category_forecasts'], dict)
