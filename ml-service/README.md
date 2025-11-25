# ML Prediction Service

Machine learning microservice for the Smart Expense Tracker application. Provides spending predictions using linear regression on historical expense data.

## Features

- **Spending Prediction**: Predicts next month's total spending based on historical data
- **Data Validation**: Requires minimum 3 months of expense history
- **Model Caching**: Caches trained models to avoid unnecessary retraining
- **RESTful API**: FastAPI-based endpoints for easy integration

## Requirements

- Python 3.9+
- Dependencies listed in `requirements.txt`

## Installation

```bash
pip install -r requirements.txt
```

## Running the Service

### Development Mode

```bash
python main.py
```

The service will start on `http://localhost:8000`

### Production Mode

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

## API Endpoints

### Health Check

```
GET /health
```

Returns service status.

**Response:**
```json
{
  "status": "ok",
  "message": "ML Service is running"
}
```

### Predict Spending

```
POST /predict
```

Predicts next month's spending based on historical expense data.

**Request Body:**
```json
{
  "user_id": "string",
  "expenses": [
    {
      "amount": 100.50,
      "date": "2023-01-15T00:00:00",
      "category": "Food"
    }
  ]
}
```

**Response (Sufficient Data):**
```json
{
  "predicted_amount": 1250.75,
  "confidence": 0.85,
  "message": "Prediction generated successfully"
}
```

**Response (Insufficient Data):**
```json
{
  "predicted_amount": 0.0,
  "confidence": 0.0,
  "message": "Need at least 3 months of data for predictions"
}
```

## Architecture

### Components

1. **main.py**: FastAPI application and endpoint definitions
2. **schemas.py**: Pydantic models for request/response validation
3. **preprocessor.py**: Data aggregation and validation functions
4. **predictor.py**: ML model training and prediction logic

### Prediction Algorithm

The service uses **Linear Regression** to predict future spending:

1. Aggregates expenses by month
2. Validates minimum 3 months of data
3. Trains linear regression model on monthly totals
4. Predicts next month's spending
5. Caches model for performance

### Model Caching

Models are cached based on input data hash to avoid retraining on identical data. Cache is stored in-memory and persists for the service lifetime.

## Testing

### Run All Tests

```bash
pytest tests/ -v
```

### Run Property-Based Tests

```bash
pytest tests/test_prediction.py -v
```

### Run API Integration Tests

```bash
pytest tests/test_api.py -v
```

### Manual Testing

```bash
python test_manual.py
```

## Property-Based Tests

The service includes comprehensive property-based tests using Hypothesis:

- **Property 24**: Prediction generation with sufficient data (Requirements 7.1)
- **Property 25**: Prediction output type validation (Requirements 7.3)

Each property test runs 100 iterations with randomly generated expense data.

## Error Handling

- **Insufficient Data**: Returns message indicating need for more data
- **Invalid Input**: Returns 422 validation error
- **Server Errors**: Returns 500 with error details (logged server-side)

## Environment Variables

```bash
PORT=8000  # Service port (default: 8000)
```

## Integration with Backend

The backend service calls this ML service via HTTP:

```javascript
// Example backend integration
const response = await axios.post('http://ml-service:8000/predict', {
  user_id: userId,
  expenses: userExpenses
});
```

## Future Enhancements

- Random Forest Regression for improved accuracy
- Category-specific predictions
- Anomaly detection for unusual spending
- Seasonal pattern analysis
- Confidence intervals for predictions
