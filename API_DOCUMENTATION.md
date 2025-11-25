# API Documentation

Complete API reference for the Smart Expense Tracker + AI Budget Advisor.

## Base URLs

- **Development**: `http://localhost:5000`
- **Production**: Your deployed backend URL

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

Tokens are obtained through the login endpoint and expire after 7 days.

## Response Format

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "field": "fieldName"
  }
}
```

## HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing or invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Authentication Endpoints

### Register User

Create a new user account.

**Endpoint**: `POST /auth/register`

**Authentication**: Not required

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Validation Rules**:
- `name`: Required, string, 2-50 characters
- `email`: Required, valid email format, unique
- `password`: Required, minimum 8 characters

**Success Response** (201):
```json
{
  "success": true,
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "message": "User registered successfully"
  }
}
```

**Error Responses**:
- `400` - Validation error or email already exists
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email already exists",
    "field": "email"
  }
}
```

---

### Login User

Authenticate and receive JWT token.

**Endpoint**: `POST /auth/login`

**Authentication**: Not required

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Responses**:
- `401` - Invalid credentials
```json
{
  "success": false,
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

---

## Expense Endpoints

All expense endpoints require authentication.

### Add Expense

Create a new expense entry.

**Endpoint**: `POST /expense/add`

**Authentication**: Required

**Request Body**:
```json
{
  "amount": 45.99,
  "category": "Food",
  "date": "2024-01-15T10:30:00.000Z",
  "description": "Lunch at restaurant"
}
```

**Validation Rules**:
- `amount`: Required, positive number
- `category`: Required, one of: Food, Travel, Shopping, Entertainment, Bills, Healthcare, Education, Other
- `date`: Required, valid ISO date string
- `description`: Optional, string, max 500 characters

**Success Response** (201):
```json
{
  "success": true,
  "data": {
    "expenseId": "507f1f77bcf86cd799439012",
    "message": "Expense added successfully"
  }
}
```

**Error Responses**:
- `400` - Validation error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Amount must be a positive number",
    "field": "amount"
  }
}
```

---

### Get All Expenses

Retrieve all expenses for the authenticated user.

**Endpoint**: `GET /expense/all`

**Authentication**: Required

**Query Parameters** (all optional):
- `startDate`: ISO date string - Filter expenses from this date
- `endDate`: ISO date string - Filter expenses until this date
- `category`: String - Filter by specific category

**Example Request**:
```
GET /expense/all?startDate=2024-01-01&endDate=2024-01-31&category=Food
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "expenses": [
      {
        "_id": "507f1f77bcf86cd799439012",
        "userId": "507f1f77bcf86cd799439011",
        "amount": 45.99,
        "category": "Food",
        "date": "2024-01-15T10:30:00.000Z",
        "description": "Lunch at restaurant",
        "createdAt": "2024-01-15T10:30:00.000Z",
        "updatedAt": "2024-01-15T10:30:00.000Z"
      },
      {
        "_id": "507f1f77bcf86cd799439013",
        "userId": "507f1f77bcf86cd799439011",
        "amount": 120.00,
        "category": "Bills",
        "date": "2024-01-10T08:00:00.000Z",
        "description": "Electricity bill",
        "createdAt": "2024-01-10T08:00:00.000Z",
        "updatedAt": "2024-01-10T08:00:00.000Z"
      }
    ],
    "total": 2
  }
}
```

---

### Update Expense

Modify an existing expense.

**Endpoint**: `PUT /expense/update/:id`

**Authentication**: Required

**URL Parameters**:
- `id`: Expense ID to update

**Request Body** (all fields optional):
```json
{
  "amount": 50.00,
  "category": "Food",
  "date": "2024-01-15T12:00:00.000Z",
  "description": "Updated description"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "message": "Expense updated successfully"
  }
}
```

**Error Responses**:
- `404` - Expense not found
- `403` - Attempting to update another user's expense

---

### Delete Expense

Remove an expense entry.

**Endpoint**: `DELETE /expense/delete/:id`

**Authentication**: Required

**URL Parameters**:
- `id`: Expense ID to delete

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "message": "Expense deleted successfully"
  }
}
```

**Error Responses**:
- `404` - Expense not found
- `403` - Attempting to delete another user's expense

---

### Export Expenses to CSV

Download all expenses as a CSV file.

**Endpoint**: `GET /expense/export`

**Authentication**: Required

**Query Parameters** (all optional):
- `startDate`: ISO date string - Export expenses from this date
- `endDate`: ISO date string - Export expenses until this date

**Success Response** (200):
```
Content-Type: text/csv
Content-Disposition: attachment; filename="expenses.csv"

Date,Category,Amount,Description
2024-01-15,Food,45.99,Lunch at restaurant
2024-01-10,Bills,120.00,Electricity bill
```

---

## Budget Endpoints

All budget endpoints require authentication.

### Set Budget

Create or update monthly budget.

**Endpoint**: `POST /budget/set`

**Authentication**: Required

**Request Body**:
```json
{
  "monthlyBudget": 2000.00
}
```

**Validation Rules**:
- `monthlyBudget`: Required, positive number

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "message": "Budget set successfully",
    "monthlyBudget": 2000.00
  }
}
```

---

### Get Current Budget

Retrieve budget with current spending calculation.

**Endpoint**: `GET /budget/current`

**Authentication**: Required

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "monthlyBudget": 2000.00,
    "currentSpending": 1250.50,
    "percentageUsed": 62.53,
    "remaining": 749.50,
    "status": "on_track"
  }
}
```

**Response Fields**:
- `monthlyBudget`: User's set budget amount
- `currentSpending`: Total expenses for current month
- `percentageUsed`: Percentage of budget consumed
- `remaining`: Budget amount remaining
- `status`: One of: `on_track`, `warning` (>80%), `exceeded`

---

## Analytics Endpoints

All analytics endpoints require authentication.

### Get Category Aggregation

Get spending totals grouped by category.

**Endpoint**: `GET /analytics/categories`

**Authentication**: Required

**Query Parameters** (all optional):
- `startDate`: ISO date string - Aggregate from this date
- `endDate`: ISO date string - Aggregate until this date

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "category": "Food",
        "total": 450.75,
        "count": 12,
        "percentage": 35.2
      },
      {
        "category": "Bills",
        "total": 380.00,
        "count": 4,
        "percentage": 29.7
      },
      {
        "category": "Shopping",
        "total": 250.00,
        "count": 5,
        "percentage": 19.5
      }
    ],
    "totalSpending": 1280.75,
    "period": {
      "startDate": "2024-01-01T00:00:00.000Z",
      "endDate": "2024-01-31T23:59:59.999Z"
    }
  }
}
```

---

### Get Monthly Aggregation

Get spending totals grouped by month.

**Endpoint**: `GET /analytics/monthly`

**Authentication**: Required

**Query Parameters** (all optional):
- `months`: Number - How many months to include (default: 6)

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "monthly": [
      {
        "month": "2024-01",
        "total": 1280.75,
        "count": 21
      },
      {
        "month": "2023-12",
        "total": 1450.20,
        "count": 25
      },
      {
        "month": "2023-11",
        "total": 1320.00,
        "count": 23
      }
    ]
  }
}
```

---

### Get Dashboard Analytics

Get combined analytics for dashboard display.

**Endpoint**: `GET /analytics/dashboard`

**Authentication**: Required

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "currentMonth": {
      "total": 1280.75,
      "count": 21,
      "budget": 2000.00,
      "percentageUsed": 64.04,
      "remaining": 719.25
    },
    "categories": [
      {
        "category": "Food",
        "total": 450.75,
        "percentage": 35.2
      }
    ],
    "monthlyTrend": [
      {
        "month": "2024-01",
        "total": 1280.75
      }
    ],
    "alerts": [
      {
        "type": "warning",
        "message": "You've used 64% of your monthly budget"
      }
    ]
  }
}
```

---

## AI Endpoints

All AI endpoints require authentication.

### Get Spending Prediction

Get ML-powered prediction for next month's spending.

**Endpoint**: `POST /ai/predict`

**Authentication**: Required

**Request Body**:
```json
{
  "userId": "507f1f77bcf86cd799439011"
}
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "predictedAmount": 1350.50,
    "confidence": 0.85,
    "message": "Based on your spending patterns, you're predicted to spend $1,350.50 next month",
    "dataPoints": 6,
    "trend": "increasing"
  }
}
```

**Error Responses**:
- `400` - Insufficient data (less than 3 months)
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_DATA",
    "message": "Need at least 3 months of expense history for predictions"
  }
}
```

---

### Get Budget Advice

Get AI-powered budget optimization suggestions.

**Endpoint**: `POST /ai/advice`

**Authentication**: Required

**Request Body**:
```json
{
  "userId": "507f1f77bcf86cd799439011",
  "budget": 2000.00
}
```

**Success Response** (200):
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "category": "Food",
        "currentSpending": 450.75,
        "suggestedReduction": 100.00,
        "percentage": 22.2,
        "message": "Consider reducing Food spending by $100 (22.2%)"
      },
      {
        "category": "Shopping",
        "currentSpending": 250.00,
        "suggestedReduction": 75.00,
        "percentage": 30.0,
        "message": "Consider reducing Shopping spending by $75 (30.0%)"
      }
    ],
    "topCategories": ["Food", "Bills", "Shopping"],
    "categoryForecasts": [
      {
        "category": "Food",
        "predictedAmount": 475.00,
        "trend": "increasing"
      },
      {
        "category": "Bills",
        "predictedAmount": 380.00,
        "trend": "stable"
      }
    ],
    "totalSavings": 175.00,
    "message": "By following these suggestions, you could save $175 per month"
  }
}
```

---

## Rate Limiting

Authentication endpoints are rate-limited to prevent abuse:

- **Register/Login**: 5 requests per minute per IP
- **Other endpoints**: 100 requests per minute per user

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640000000
```

---

## Error Codes Reference

| Code | Description |
|------|-------------|
| `VALIDATION_ERROR` | Input validation failed |
| `INVALID_CREDENTIALS` | Wrong email or password |
| `UNAUTHORIZED` | Missing or invalid JWT token |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Resource not found |
| `DUPLICATE_EMAIL` | Email already registered |
| `INSUFFICIENT_DATA` | Not enough data for ML prediction |
| `ML_SERVICE_ERROR` | ML service unavailable |
| `DATABASE_ERROR` | Database operation failed |
| `INTERNAL_ERROR` | Unexpected server error |

---

## Examples

### Complete User Flow

#### 1. Register
```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

#### 2. Login
```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

#### 3. Add Expense
```bash
curl -X POST http://localhost:5000/expense/add \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "amount": 45.99,
    "category": "Food",
    "date": "2024-01-15T10:30:00.000Z",
    "description": "Lunch"
  }'
```

#### 4. Set Budget
```bash
curl -X POST http://localhost:5000/budget/set \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "monthlyBudget": 2000.00
  }'
```

#### 5. Get Dashboard Analytics
```bash
curl -X GET http://localhost:5000/analytics/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

#### 6. Get AI Prediction
```bash
curl -X POST http://localhost:5000/ai/predict \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "userId": "YOUR_USER_ID"
  }'
```

---

## Postman Collection

A Postman collection with all endpoints is available in the repository:
- Import `postman_collection.json` into Postman
- Set the `{{baseUrl}}` environment variable
- Set the `{{token}}` variable after login

---

## WebSocket Support

Currently not implemented. Future versions may include real-time updates for:
- Budget alerts
- Expense notifications
- Live dashboard updates

---

## Versioning

Current API version: **v1**

The API follows semantic versioning. Breaking changes will be introduced in new major versions with a deprecation period for old versions.

---

## Support

For API issues or questions:
- Check the [README.md](./README.md) for general documentation
- Review [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment issues
- Open an issue on GitHub
