# Architecture Documentation

## System Overview

The Smart Expense Tracker + AI Budget Advisor follows a microservices architecture with three main components:

1. **React Frontend** - User interface and client-side logic
2. **Express Backend** - REST API and business logic
3. **ML Service** - Machine learning predictions and recommendations

```
┌─────────────────────────────────────────────────────────────┐
│                         User Browser                         │
│                      (React Frontend)                        │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS/REST
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Express Backend API                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Auth Module  │  │Expense Module│  │Budget Module │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │Analytics Mod │  │  AI Proxy    │  │Error Handler │     │
│  └──────────────┘  └──────┬───────┘  └──────────────┘     │
└────────────┬───────────────┼──────────────────────────────┘
             │               │
             │               │ HTTP
             │               │
    ┌────────▼────────┐     │
    │    MongoDB      │     │
    │   Database      │     │
    └─────────────────┘     │
                            │
                   ┌────────▼────────┐
                   │   ML Service    │
                   │   (FastAPI)     │
                   │  ┌───────────┐  │
                   │  │ Predictor │  │
                   │  └───────────┘  │
                   │  ┌───────────┐  │
                   │  │  Advisor  │  │
                   │  └───────────┘  │
                   └─────────────────┘
```

## Component Architecture

### Frontend Architecture

```
client/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── auth/           # Authentication components
│   │   ├── expense/        # Expense management
│   │   ├── budget/         # Budget components
│   │   ├── analytics/      # Charts and visualizations
│   │   └── ai/             # AI insights components
│   ├── pages/              # Page-level components
│   │   ├── Dashboard.tsx   # Main analytics dashboard
│   │   ├── Expenses.tsx    # Expense management page
│   │   └── AIAdvisor.tsx   # AI recommendations page
│   ├── services/           # API communication layer
│   │   ├── authService.ts
│   │   ├── expenseService.ts
│   │   ├── budgetService.ts
│   │   ├── analyticsService.ts
│   │   └── aiService.ts
│   ├── context/            # React Context for state
│   │   ├── AuthContext.tsx
│   │   └── ToastContext.tsx
│   ├── utils/              # Helper functions
│   │   ├── errorHandler.ts
│   │   └── retryHelper.ts
│   └── App.tsx             # Root component
```

**Key Design Patterns**:
- **Component Composition**: Small, reusable components
- **Service Layer**: Centralized API communication
- **Context API**: Global state management for auth and notifications
- **Error Boundaries**: Graceful error handling
- **Lazy Loading**: Code splitting for performance

### Backend Architecture

```
server/
├── src/
│   ├── controllers/        # Request handlers
│   │   ├── authController.ts
│   │   ├── expenseController.ts
│   │   ├── budgetController.ts
│   │   ├── analyticsController.ts
│   │   └── aiController.ts
│   ├── models/             # Mongoose schemas
│   │   ├── User.ts
│   │   ├── Expense.ts
│   │   └── Budget.ts
│   ├── routes/             # API route definitions
│   │   ├── authRoutes.ts
│   │   ├── expenseRoutes.ts
│   │   ├── budgetRoutes.ts
│   │   ├── analyticsRoutes.ts
│   │   └── aiRoutes.ts
│   ├── middleware/         # Custom middleware
│   │   ├── authMiddleware.ts
│   │   ├── validationMiddleware.ts
│   │   └── errorMiddleware.ts
│   ├── services/           # Business logic
│   │   ├── aiService.ts
│   │   └── alertService.ts
│   ├── config/             # Configuration
│   │   └── database.ts
│   └── index.ts            # Application entry point
```

**Key Design Patterns**:
- **MVC Pattern**: Separation of concerns
- **Middleware Chain**: Request processing pipeline
- **Service Layer**: Business logic abstraction
- **Repository Pattern**: Data access abstraction (via Mongoose)
- **Error Handling**: Centralized error middleware

### ML Service Architecture

```
ml-service/
├── main.py                 # FastAPI application
├── predictor.py            # Prediction logic
├── advisor.py              # Recommendation logic
├── preprocessor.py         # Data preprocessing
├── schemas.py              # Pydantic models
├── models/                 # Saved ML models
└── tests/                  # Unit and property tests
```

**Key Design Patterns**:
- **Microservice**: Independent deployment and scaling
- **Model Caching**: Avoid retraining on every request
- **Data Validation**: Pydantic schemas
- **Async Processing**: FastAPI async endpoints

## Data Flow

### User Registration Flow

```
User → Frontend → POST /auth/register → Backend
                                          ↓
                                    Validate Input
                                          ↓
                                    Hash Password
                                          ↓
                                    Save to MongoDB
                                          ↓
                                    Generate JWT
                                          ↓
Frontend ← Response with Token ← Backend
```

### Expense Creation Flow

```
User → Frontend → POST /expense/add → Backend
                                        ↓
                                  Verify JWT Token
                                        ↓
                                  Validate Input
                                        ↓
                                  Save to MongoDB
                                        ↓
Frontend ← Success Response ← Backend
```

### AI Prediction Flow

```
User → Frontend → POST /ai/predict → Backend
                                       ↓
                                 Verify JWT Token
                                       ↓
                                 Fetch User Expenses
                                       ↓
                                 POST to ML Service
                                       ↓
                                    ML Service
                                       ↓
                                 Preprocess Data
                                       ↓
                                 Train/Load Model
                                       ↓
                                 Generate Prediction
                                       ↓
Frontend ← Prediction Result ← Backend ← ML Service
```

## Database Schema

### User Collection

```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `email`: Unique index for fast lookup and duplicate prevention

### Expense Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, indexed),
  amount: Number,
  category: String (enum),
  date: Date (indexed),
  description: String,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `userId`: For user-specific queries
- `date`: For time-range queries
- `userId + date`: Compound index for filtered queries

### Budget Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User, unique),
  monthlyBudget: Number,
  createdAt: Date,
  updatedAt: Date
}
```

**Indexes**:
- `userId`: Unique index (one budget per user)

## Security Architecture

### Authentication Flow

```
1. User submits credentials
2. Backend validates and generates JWT
3. JWT contains: userId, email, expiration
4. JWT signed with secret key
5. Client stores JWT in localStorage
6. Client includes JWT in Authorization header
7. Backend middleware verifies JWT on each request
```

### Security Layers

**Frontend Security**:
- Input sanitization
- XSS prevention (React's built-in escaping)
- HTTPS enforcement
- Secure token storage

**Backend Security**:
- Password hashing (bcrypt, 10 rounds)
- JWT token validation
- Input validation (express-validator)
- SQL injection prevention (Mongoose ODM)
- Rate limiting on auth endpoints
- CORS configuration
- Error message sanitization

**Database Security**:
- User data isolation (userId filtering)
- Connection string encryption
- Access control (MongoDB authentication)
- Backup and recovery procedures

## API Communication

### Request/Response Cycle

```
Frontend                Backend                 Database
   │                       │                       │
   ├──HTTP Request────────>│                       │
   │  (with JWT)           │                       │
   │                       ├──Verify JWT           │
   │                       │                       │
   │                       ├──Validate Input       │
   │                       │                       │
   │                       ├──Query Database──────>│
   │                       │                       │
   │                       │<──Return Data─────────┤
   │                       │                       │
   │                       ├──Process Data         │
   │                       │                       │
   │<──HTTP Response───────┤                       │
   │  (JSON)               │                       │
```

### Error Handling Flow

```
Error Occurs
    ↓
Caught by try-catch
    ↓
Passed to Error Middleware
    ↓
Log Error (if 500)
    ↓
Sanitize Error Message
    ↓
Return Appropriate Status Code
    ↓
Frontend Displays User-Friendly Message
```

## ML Pipeline

### Training Pipeline

```
1. Fetch User Expenses from Backend
2. Preprocess Data
   - Group by month
   - Calculate monthly totals
   - Handle missing months
3. Feature Engineering
   - Time-based features
   - Trend calculation
4. Train Model
   - Linear Regression for predictions
   - Category-wise analysis for advice
5. Cache Model
   - Store in memory
   - 24-hour TTL
6. Return Predictions
```

### Prediction Process

```
Historical Data → Preprocessing → Feature Extraction
                                        ↓
                                  Load/Train Model
                                        ↓
                                  Generate Prediction
                                        ↓
                                  Calculate Confidence
                                        ↓
                                  Return Result
```

## Scalability Considerations

### Horizontal Scaling

**Frontend**:
- Static files served via CDN
- Multiple instances behind load balancer
- No server-side state

**Backend**:
- Stateless API design
- JWT tokens (no session storage)
- Multiple instances behind load balancer
- Connection pooling for database

**ML Service**:
- Independent scaling from main backend
- Model caching to reduce computation
- Async processing for long-running tasks
- Queue system for batch predictions (future)

### Vertical Scaling

**Database**:
- MongoDB Atlas auto-scaling
- Read replicas for analytics queries
- Sharding for large datasets (future)

**Caching Strategy**:
- Model caching (ML Service)
- Budget data caching (Backend)
- API response caching (future)

## Performance Optimization

### Frontend Optimizations

- Code splitting and lazy loading
- Image optimization
- Memoization of expensive calculations
- Virtual scrolling for large lists
- Debounced search inputs
- Service worker for offline support (future)

### Backend Optimizations

- Database indexing
- Query optimization
- Connection pooling
- Response compression
- Pagination for large datasets
- Caching frequently accessed data

### ML Service Optimizations

- Model caching
- Batch prediction processing
- Async endpoints
- Result caching (24-hour TTL)
- Lightweight models (Linear Regression)

## Monitoring and Logging

### Logging Strategy

**Frontend**:
- Error logging to console (development)
- Error tracking service (production)
- User action analytics

**Backend**:
- Request logging (Morgan)
- Error logging with stack traces
- Authentication failure tracking
- Performance metrics

**ML Service**:
- Prediction request logging
- Model performance metrics
- Error tracking

### Health Checks

```
GET /health
Response: {
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "uptime": 3600,
  "database": "connected",
  "mlService": "available"
}
```

## Deployment Architecture

### Development Environment

```
localhost:3000 (Frontend)
     ↓
localhost:5000 (Backend)
     ↓
localhost:27017 (MongoDB)
     ↓
localhost:8000 (ML Service)
```

### Production Environment

```
CDN (Frontend Static Files)
     ↓
Load Balancer
     ↓
Backend Instances (Auto-scaled)
     ↓
MongoDB Atlas (Managed)
     ↓
ML Service Instances (Auto-scaled)
```

## Technology Decisions

### Why React?

- Component-based architecture
- Large ecosystem and community
- Excellent developer experience
- Virtual DOM for performance
- TypeScript support

### Why Express?

- Minimal and flexible
- Large middleware ecosystem
- Easy to understand and maintain
- Excellent TypeScript support
- Industry standard

### Why MongoDB?

- Flexible schema for evolving requirements
- JSON-like documents match JavaScript objects
- Excellent Node.js integration (Mongoose)
- Horizontal scaling capabilities
- Atlas managed service

### Why FastAPI (ML Service)?

- High performance (async support)
- Automatic API documentation
- Pydantic validation
- Easy integration with ML libraries
- Modern Python features

### Why Scikit-learn?

- Industry-standard ML library
- Simple API for common algorithms
- Excellent documentation
- Lightweight models
- Easy serialization

## Future Architecture Enhancements

### Phase 2

- **Redis Caching**: Response caching and session storage
- **Message Queue**: RabbitMQ/Redis for async tasks
- **WebSocket**: Real-time updates
- **GraphQL**: More flexible API queries

### Phase 3

- **Microservices**: Split backend into smaller services
- **Event Sourcing**: Audit trail and data recovery
- **CQRS**: Separate read and write models
- **Kubernetes**: Container orchestration

### Phase 4

- **Mobile Apps**: React Native for iOS/Android
- **Offline Support**: Progressive Web App
- **Advanced ML**: Deep learning models
- **Real-time Collaboration**: Multi-user features

## Disaster Recovery

### Backup Strategy

- **Database**: Daily automated backups (MongoDB Atlas)
- **Code**: Version control (Git)
- **Environment**: Infrastructure as Code

### Recovery Procedures

1. Restore database from latest backup
2. Deploy latest stable version
3. Verify all services are operational
4. Notify users of any data loss

### High Availability

- Multiple backend instances
- Database replication
- Load balancer health checks
- Automatic failover

## Compliance and Privacy

### Data Privacy

- User data isolation at database level
- Password hashing (never stored in plaintext)
- JWT tokens expire after 7 days
- No third-party data sharing

### GDPR Compliance (Future)

- User data export functionality
- Account deletion with data removal
- Privacy policy and terms of service
- Cookie consent management

## Development Workflow

### Git Workflow

```
main (production)
  ↑
develop (staging)
  ↑
feature/* (development)
```

### CI/CD Pipeline

```
1. Push to feature branch
2. Run tests (unit, integration, property)
3. Code review
4. Merge to develop
5. Deploy to staging
6. Run E2E tests
7. Merge to main
8. Deploy to production
```

### Testing Strategy

- **Unit Tests**: Individual functions and components
- **Integration Tests**: API endpoints and database
- **Property Tests**: Correctness properties (100+ iterations)
- **E2E Tests**: Complete user flows

## Conclusion

This architecture provides a solid foundation for a scalable, maintainable, and secure expense tracking application with AI capabilities. The microservices approach allows independent scaling and deployment of components, while the clear separation of concerns makes the codebase easy to understand and extend.
