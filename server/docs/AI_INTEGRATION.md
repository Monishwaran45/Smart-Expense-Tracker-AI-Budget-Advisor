# AI Service Integration

This document describes the integration between the backend API and the ML prediction service.

## Overview

The backend integrates with a Python-based ML service to provide:
- Spending predictions for the next month
- Budget optimization advice and recommendations

## Architecture

```
Backend API (Express) <--HTTP--> ML Service (FastAPI)
```

The integration includes:
- **Retry Logic**: Automatic retry with exponential backoff (3 attempts)
- **Caching**: 24-hour TTL cache to reduce ML service load
- **Error Handling**: Graceful degradation when ML service is unavailable

## API Endpoints

### POST /ai/predict

Get spending prediction for the authenticated user.

**Authentication**: Required (JWT Bearer token)

**Request**: No body required (uses authenticated user's expense data)

**Response**:
```json
{
  "success": true,
  "data": {
    "predicted_amount": 1250.50,
    "confidence": 0.85,
    "message": "Prediction generated successfully"
  }
}
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid authentication token
- `503 Service Unavailable`: ML service is temporarily unavailable
- `500 Internal Server Error`: Unexpected error occurred

### POST /ai/advice

Get budget optimization advice for the authenticated user.

**Authentication**: Required (JWT Bearer token)

**Request**: No body required (uses authenticated user's budget and expense data)

**Response**:
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "category": "Food",
        "current_spending": 500,
        "suggested_reduction": 100,
        "percentage": 20,
        "message": "Consider reducing Food spending by $100 (20%)"
      }
    ],
    "top_categories": ["Food", "Shopping", "Entertainment"],
    "category_forecasts": {
      "Food": 450,
      "Shopping": 300,
      "Entertainment": 200
    }
  }
}
```

**Error Responses**:
- `400 Bad Request`: User has not set a monthly budget
- `401 Unauthorized`: Missing or invalid authentication token
- `503 Service Unavailable`: ML service is temporarily unavailable
- `500 Internal Server Error`: Unexpected error occurred

## Configuration

The ML service URL is configured via environment variable:

```env
ML_SERVICE_URL=http://localhost:8000
```

## Caching

Results are cached for 24 hours to improve performance and reduce load on the ML service:

- **Prediction cache key**: `prediction:{userId}`
- **Advice cache key**: `advice:{userId}:{budget}`

Cache is automatically invalidated after 24 hours.

## Retry Logic

When the ML service is unavailable, the system automatically retries with exponential backoff:

1. **Attempt 1**: Immediate
2. **Attempt 2**: After 1 second
3. **Attempt 3**: After 2 seconds

If all attempts fail, a 503 Service Unavailable error is returned to the client.

## Error Handling

The integration handles various error scenarios:

1. **ML Service Down**: Returns 503 with user-friendly message
2. **Insufficient Data**: Returns success with message indicating more data needed
3. **No Budget Set**: Returns 400 for advice endpoint
4. **Network Errors**: Automatic retry with exponential backoff
5. **Client Errors (4xx)**: No retry, immediate error response

## Testing

Integration tests are available in `tests/ai-integration.test.ts`:

```bash
npm test -- ai-integration.test.ts
```

Tests verify:
- Authentication requirements
- Error handling for missing data
- ML service unavailability handling
- Proper response formats

## Implementation Details

### Files

- `src/services/aiService.ts`: HTTP client with retry and caching logic
- `src/controllers/aiController.ts`: Request handlers for AI endpoints
- `src/routes/aiRoutes.ts`: Route definitions
- `tests/ai-integration.test.ts`: Integration tests

### Key Features

1. **Singleton Service**: AIService is exported as a singleton to maintain cache across requests
2. **Type Safety**: Full TypeScript types for requests and responses
3. **Logging**: Comprehensive logging for debugging and monitoring
4. **Timeout**: 30-second timeout for ML service requests
