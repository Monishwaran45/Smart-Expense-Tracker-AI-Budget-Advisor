# AI Insights Components

This directory contains the AI-powered insights components for the Smart Expense Tracker application.

## Components

### AIInsightsBox
The main container component that orchestrates all AI insights. It:
- Fetches prediction data from the ML service
- Fetches budget advice and recommendations
- Generates alerts based on spending patterns
- Handles loading and error states
- Displays all AI components in a cohesive layout

**Usage:**
```tsx
import AIInsightsBox from './components/AIInsightsBox';

<AIInsightsBox />
```

### PredictionCard
Displays the predicted spending for the next month with:
- Predicted amount
- Confidence level
- Comparison to budget
- Visual progress bar

**Props:**
- `predictedAmount: number` - The predicted spending amount
- `confidence: number` - Confidence level (0-1)
- `budget?: number` - Optional budget for comparison
- `message?: string` - Optional message for insufficient data

### AlertBanner
Shows spending alerts with different severity levels:
- **CRITICAL**: Current spending exceeds budget
- **WARNING**: Spending at 80% or more of budget
- **PREDICTED_OVERSPENDING**: Predicted spending exceeds budget
- **NONE**: Within budget (success message)

**Props:**
- `alerts: Alert[]` - Array of alert objects

### SuggestionList
Displays personalized budget recommendations with:
- Category-specific suggestions
- Current spending amounts
- Suggested reduction amounts
- Percentage reduction needed
- Visual progress bars

**Props:**
- `suggestions: Suggestion[]` - Array of suggestion objects
- `message?: string` - Optional message for no suggestions

### CategoryForecast
Shows predicted spending for each expense category:
- Individual category predictions
- Visual bars comparing categories
- Highlights top 3 spending categories
- Sorted by predicted amount

**Props:**
- `forecasts: Record<string, number>` - Category name to predicted amount mapping
- `topCategories?: string[]` - Optional array of top category names

## Data Flow

1. **AIInsightsBox** loads on Dashboard mount
2. Fetches budget data from `/budget/current`
3. Fetches prediction from `/ai/predict`
4. Fetches advice from `/ai/advice`
5. Generates alerts based on budget and prediction
6. Passes data to child components

## Error Handling

- **Insufficient Data**: Shows helpful message when user has less than 3 months of data
- **Service Unavailable**: Displays retry button when ML service is down
- **No Budget Set**: Prompts user to set a budget before viewing insights
- **Loading States**: Shows spinner while fetching data

## Requirements Validated

This implementation validates the following requirements:
- **7.1**: Prediction generation with sufficient data
- **7.5**: Display predicted amount alongside budget
- **8.1**: Overspending alert with overage amount
- **8.2**: Warning notification at 80% budget usage
- **8.3**: Critical alert when budget exceeded
- **9.1**: Top categories identification
- **9.2**: Reduction suggestions for high spenders
- **9.3**: Percentage reduction calculation
- **9.4**: Actionable recommendations in natural language
- **9.5**: Category-wise forecast predictions
