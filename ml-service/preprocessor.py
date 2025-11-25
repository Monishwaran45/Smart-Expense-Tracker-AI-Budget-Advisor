from datetime import datetime
from typing import List, Dict
import pandas as pd
from collections import defaultdict


def aggregate_monthly_totals(expenses: List[Dict]) -> pd.DataFrame:
    """
    Aggregate expenses by month and return a DataFrame with monthly totals.
    
    Args:
        expenses: List of expense dictionaries with 'amount' and 'date' fields
        
    Returns:
        DataFrame with columns ['month', 'total'] sorted by month
    """
    if not expenses:
        return pd.DataFrame(columns=['month', 'total'])
    
    # Group expenses by year-month
    monthly_data = defaultdict(float)
    
    for expense in expenses:
        date_str = expense['date']
        # Parse ISO format date
        date_obj = datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        # Create year-month key (e.g., "2024-01")
        month_key = date_obj.strftime('%Y-%m')
        monthly_data[month_key] += expense['amount']
    
    # Convert to DataFrame
    df = pd.DataFrame([
        {'month': month, 'total': total}
        for month, total in monthly_data.items()
    ])
    
    # Sort by month
    df = df.sort_values('month').reset_index(drop=True)
    
    return df


def validate_sufficient_data(monthly_df: pd.DataFrame, min_months: int = 3) -> bool:
    """
    Check if there is sufficient data for prediction.
    
    Args:
        monthly_df: DataFrame with monthly aggregated data
        min_months: Minimum number of months required
        
    Returns:
        True if sufficient data exists, False otherwise
    """
    return len(monthly_df) >= min_months
