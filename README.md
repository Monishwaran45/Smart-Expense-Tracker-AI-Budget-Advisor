# Smart Expense Tracker + AI Budget Advisor

A full-stack web application that enables users to track daily expenses, categorize spending, visualize financial data through analytics dashboards, and receive AI-powered budget recommendations using machine learning.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://www.python.org/)

## 📋 Table of Contents

- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Documentation](#documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### Core Features
- ✅ **User Authentication**: Secure JWT-based authentication with password hashing
- ✅ **Expense Management**: Add, edit, delete, and categorize expenses
- ✅ **Budget Tracking**: Set monthly budgets and track spending progress
- ✅ **Visual Analytics**: Interactive charts and graphs for spending insights
- ✅ **Data Export**: Export expense data to CSV for external analysis
- ✅ **Category Management**: 8 predefined categories for expense organization

### AI-Powered Features
- 🤖 **Spending Predictions**: ML-based forecasting of next month's expenses
- 🚨 **Smart Alerts**: Proactive notifications for budget overruns
- 💡 **Budget Optimization**: Personalized suggestions to reduce spending
- 📊 **Category Forecasts**: Individual predictions for each spending category
- 🎯 **Trend Analysis**: Historical spending pattern analysis

## 📸 Screenshots

> **Note**: Screenshots will be added to the `docs/screenshots/` directory as the application is deployed.

Key features to be showcased:
- Dashboard with analytics and charts
- Expense management interface
- AI-powered predictions and recommendations
- Budget tracking and alerts
- Mobile-responsive design

See [docs/screenshots/README.md](./docs/screenshots/README.md) for screenshot guidelines and sample data.

## 🛠 Tech Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Styling**: TailwindCSS
- **Charts**: Recharts for data visualization
- **HTTP Client**: Axios
- **Routing**: React Router v6
- **Build Tool**: Vite
- **State Management**: React Context API
- **Testing**: Vitest, React Testing Library

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express with TypeScript
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Bcrypt for password hashing
- **Validation**: Express-validator
- **Testing**: Jest, fast-check (property-based testing)

### ML Service
- **Language**: Python 3.9+
- **Framework**: FastAPI
- **ML Library**: Scikit-learn
- **Data Processing**: Pandas, NumPy
- **Testing**: Pytest, Hypothesis (property-based testing)
- **Server**: Uvicorn (ASGI server)

### DevOps
- **Containerization**: Docker, Docker Compose
- **CI/CD**: GitHub Actions (optional)
- **Deployment**: Railway, Render, Vercel, Netlify
- **Database Hosting**: MongoDB Atlas

## Project Structure

```
expense-tracker-ai/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service layer
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── server/                 # Express backend
│   ├── src/
│   │   ├── controllers/   # Request handlers
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # API routes
│   │   ├── middleware/    # Custom middleware
│   │   └── index.ts
│   ├── tests/             # Backend tests
│   └── package.json
├── ml-service/            # Python ML service
│   ├── main.py           # FastAPI app
│   ├── models/           # Saved ML models
│   ├── tests/            # ML service tests
│   └── requirements.txt
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18+ and npm
- **Python** 3.9+
- **MongoDB** (local installation or MongoDB Atlas account)
- **Docker** (optional, for containerized deployment)
- **Git**

### Quick Start (Docker - Recommended)

The fastest way to get started is using Docker Compose:

```bash
# Clone the repository
git clone <repository-url>
cd expense-tracker-ai

# Copy environment file
cp .env.production.example .env

# Edit .env with your configuration
# At minimum, set JWT_SECRET

# Start all services
docker-compose up --build
```

Services will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **ML Service**: http://localhost:8000
- **MongoDB**: localhost:27017

For detailed quick start instructions, see [QUICKSTART.md](./QUICKSTART.md).

### Manual Installation

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd expense-tracker-ai
```

#### 2. Set Up Backend

```bash
cd server
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Start development server
npm run dev
```

The backend will run on http://localhost:5000

#### 3. Set Up Frontend

```bash
cd client
npm install

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your backend API URL

# Start development server
npm run dev
```

The frontend will run on http://localhost:3000

#### 4. Set Up ML Service

```bash
cd ml-service

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Start the service
python main.py
```

The ML service will run on http://localhost:8000

### Environment Variables

#### Backend (`server/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/expense-tracker` |
| `JWT_SECRET` | Secret key for JWT signing (min 32 chars) | `your_secure_random_secret_here` |
| `ML_SERVICE_URL` | URL of the ML service | `http://localhost:8000` |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `CORS_ORIGIN` | Allowed frontend origin | `http://localhost:3000` |

**Generate a secure JWT secret**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

#### Frontend (`client/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:5000` |
| `VITE_ENV` | Environment mode | `development` or `production` |

#### ML Service (`ml-service/.env`)

| Variable | Description | Example |
|----------|-------------|---------|
| `MODEL_PATH` | Directory for saved models | `./models` |
| `PORT` | ML service port | `8000` |
| `LOG_LEVEL` | Logging level | `info`, `debug`, `error` |

See `.env.example` files in each directory for complete configuration templates.

## 💻 Development

### Running Services Individually

**Frontend Development Server**
```bash
cd client
npm run dev
# Runs on http://localhost:3000
```

**Backend Development Server**
```bash
cd server
npm run dev
# Runs on http://localhost:5000
# Auto-reloads on file changes
```

**ML Service Development Server**
```bash
cd ml-service
source venv/bin/activate  # or venv\Scripts\activate on Windows
python main.py
# Runs on http://localhost:8000
# Auto-reloads with --reload flag
```

### Building for Production

**Frontend**
```bash
cd client
npm run build
# Output in client/dist/
```

**Backend**
```bash
cd server
npm run build
# Output in server/dist/
```

**ML Service**
```bash
cd ml-service
# No build step required for Python
# Use uvicorn for production:
uvicorn main:app --host 0.0.0.0 --port 8000
```

## 📚 Documentation

> **[📑 Complete Documentation Index](./DOCUMENTATION_INDEX.md)** - Find all documentation organized by topic

### Core Documentation

- **[Quick Start Guide](./QUICKSTART.md)** - Get running in 5 minutes
- **[Setup Guide](./SETUP_GUIDE.md)** - Detailed installation and configuration
- **[Features Documentation](./FEATURES.md)** - Complete feature guide with examples
- **[API Documentation](./API_DOCUMENTATION.md)** - Complete API reference with request/response examples
- **[Architecture Guide](./ARCHITECTURE.md)** - System architecture and design decisions
- **[Deployment Guide](./DEPLOYMENT.md)** - Production deployment instructions
- **[Environment Variables](./ENVIRONMENT_VARIABLES.md)** - Complete environment configuration reference

### API Endpoints Overview

#### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and receive JWT token

#### Expenses
- `POST /expense/add` - Create new expense
- `GET /expense/all` - Get all user expenses (with filters)
- `PUT /expense/update/:id` - Update existing expense
- `DELETE /expense/delete/:id` - Delete expense
- `GET /expense/export` - Export expenses to CSV

#### Budget
- `POST /budget/set` - Set or update monthly budget
- `GET /budget/current` - Get budget with spending calculation

#### Analytics
- `GET /analytics/categories` - Category-wise spending aggregation
- `GET /analytics/monthly` - Monthly spending trends
- `GET /analytics/dashboard` - Combined dashboard data

#### AI
- `POST /ai/predict` - Get ML-powered spending prediction
- `POST /ai/advice` - Get personalized budget recommendations

For detailed API documentation with request/response examples, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

## 🧪 Testing

The project uses a comprehensive testing strategy with multiple testing approaches:

### Testing Frameworks

- **Backend**: Jest with fast-check for property-based testing
- **Frontend**: Vitest with React Testing Library
- **ML Service**: Pytest with Hypothesis for property-based testing

### Running Tests

**Backend Tests**
```bash
cd server

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- expense.property.test.ts
```

**Frontend Tests**
```bash
cd client

# Run all tests
npm test

# Run integration tests
npm run test:integration
```

**ML Service Tests**
```bash
cd ml-service

# Activate virtual environment
source venv/bin/activate  # or venv\Scripts\activate

# Run all tests
pytest

# Run with coverage
pytest --cov=.

# Run specific test file
pytest tests/test_prediction.py
```

### Property-Based Testing

The project extensively uses property-based testing to verify correctness properties:

- **100+ iterations** per property test with random inputs
- **36 correctness properties** covering all requirements
- Tests validate universal properties that should hold for all inputs
- Complements traditional unit tests for comprehensive coverage

Example property test:
```typescript
// Feature: expense-tracker-ai, Property 6: Expense creation and association
test('expense creation associates with correct user', () => {
  fc.assert(
    fc.property(
      fc.record({
        amount: fc.float({ min: 0.01, max: 100000 }),
        category: fc.constantFrom('Food', 'Travel', 'Shopping'),
        date: fc.date(),
        description: fc.string({ maxLength: 500 })
      }),
      fc.uuid(),
      async (expenseData, userId) => {
        const created = await createExpense(userId, expenseData);
        const retrieved = await getExpense(created.id);
        expect(retrieved.userId).toBe(userId);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Test Coverage

The test suite covers:
- ✅ Authentication and authorization
- ✅ Expense CRUD operations
- ✅ Budget management
- ✅ Category aggregation
- ✅ CSV export functionality
- ✅ ML predictions and advice
- ✅ Alert system
- ✅ Error handling
- ✅ Input validation

## 🚢 Deployment

### Docker Deployment (Recommended)

The easiest way to deploy is using Docker Compose:

```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up -d --build

# Development deployment
docker-compose up -d --build
```

### Platform-Specific Deployment

#### Frontend (Vercel/Netlify)

**Vercel**:
```bash
cd client
npm run build
vercel --prod
```

**Netlify**:
```bash
cd client
npm run build
netlify deploy --prod --dir=dist
```

#### Backend (Railway/Render)

**Railway**:
```bash
# Install Railway CLI
npm i -g @railway/cli

# Deploy
cd server
railway up
```

**Render**:
- Connect your GitHub repository
- Select `server` directory
- Set build command: `npm install && npm run build`
- Set start command: `npm start`

#### ML Service (Railway/Render)

**Railway**:
```bash
cd ml-service
railway up
```

**Render**:
- Connect your GitHub repository
- Select `ml-service` directory
- Set build command: `pip install -r requirements.txt`
- Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`

#### Database (MongoDB Atlas)

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user
3. Whitelist your IP or allow access from anywhere (0.0.0.0/0)
4. Get your connection string
5. Update `MONGODB_URI` in your backend environment variables

### Environment Variables for Production

Ensure you set these environment variables in your deployment platform:

**Backend**:
- `MONGODB_URI` - Your MongoDB Atlas connection string
- `JWT_SECRET` - Strong random secret (32+ characters)
- `ML_SERVICE_URL` - URL of your deployed ML service
- `NODE_ENV=production`
- `CORS_ORIGIN` - Your frontend URL

**Frontend**:
- `VITE_API_URL` - Your backend API URL
- `VITE_ENV=production`

**ML Service**:
- `MODEL_PATH=/app/models`
- `PORT` - Set by platform or use 8000
- `LOG_LEVEL=info`

### Deployment Checklist

- [ ] Set all environment variables
- [ ] Configure CORS for your frontend domain
- [ ] Set up MongoDB Atlas with proper security
- [ ] Generate strong JWT secret
- [ ] Enable HTTPS on all services
- [ ] Set up monitoring and logging
- [ ] Configure backup strategy for database
- [ ] Test all API endpoints in production
- [ ] Verify ML service connectivity

For comprehensive deployment instructions, troubleshooting, and platform-specific guides, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

### Getting Started

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests to ensure everything works
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to your branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR
- Keep commits atomic and well-described

### Testing Requirements

All contributions must include:
- Unit tests for new functions/components
- Property-based tests for correctness properties
- Integration tests for API endpoints
- Documentation updates

### Code Review Process

1. Automated tests must pass
2. Code review by maintainers
3. Address any feedback
4. Merge once approved

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by personal finance management needs
- Uses property-based testing methodology for correctness
- Follows microservices architecture best practices

## 📧 Support

For questions, issues, or feature requests:

- Open an issue on GitHub
- Check existing documentation
- Review closed issues for solutions

## 🗺 Roadmap

### Phase 2 (Planned)
- [ ] Recurring expense templates
- [ ] Multi-currency support
- [ ] Expense sharing between users
- [ ] Receipt image upload with OCR
- [ ] Mobile app (React Native)

### Phase 3 (Future)
- [ ] Bank account integration
- [ ] Advanced anomaly detection
- [ ] Goal-based savings recommendations
- [ ] Email/SMS notifications
- [ ] Export to accounting software

### Phase 4 (Vision)
- [ ] Real-time collaboration
- [ ] Advanced ML models (deep learning)
- [ ] Seasonal spending analysis
- [ ] Investment tracking
- [ ] Financial health score

## 📊 Project Status

- ✅ Core features implemented
- ✅ AI predictions and recommendations
- ✅ Comprehensive test coverage
- ✅ Production-ready deployment
- ✅ Complete documentation
- 🚧 Mobile app (planned)
- 🚧 Bank integration (planned)

## 🔗 Links

- [API Documentation](./API_DOCUMENTATION.md)
- [Architecture Guide](./ARCHITECTURE.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Quick Start Guide](./QUICKSTART.md)

---

**Made with ❤️ using React, Node.js, and Python**
