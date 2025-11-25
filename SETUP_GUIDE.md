# Complete Setup Guide

This guide provides detailed instructions for setting up the Smart Expense Tracker + AI Budget Advisor on your local machine.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Installation Methods](#installation-methods)
3. [Detailed Setup Steps](#detailed-setup-steps)
4. [Configuration](#configuration)
5. [Verification](#verification)
6. [Troubleshooting](#troubleshooting)
7. [Next Steps](#next-steps)

## Prerequisites

### Required Software

#### Node.js and npm

**Version**: Node.js 18+ and npm 9+

**Installation**:

- **Windows/Mac**: Download from [nodejs.org](https://nodejs.org/)
- **Linux (Ubuntu/Debian)**:
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
  sudo apt-get install -y nodejs
  ```
- **Mac (Homebrew)**:
  ```bash
  brew install node
  ```

**Verify Installation**:
```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

#### Python

**Version**: Python 3.9+

**Installation**:

- **Windows**: Download from [python.org](https://www.python.org/downloads/)
- **Mac (Homebrew)**:
  ```bash
  brew install python@3.9
  ```
- **Linux (Ubuntu/Debian)**:
  ```bash
  sudo apt-get update
  sudo apt-get install python3.9 python3.9-venv python3-pip
  ```

**Verify Installation**:
```bash
python --version  # or python3 --version
# Should show Python 3.9.x or higher
```

#### MongoDB

**Option 1: Local Installation**

- **Windows**: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- **Mac (Homebrew)**:
  ```bash
  brew tap mongodb/brew
  brew install mongodb-community
  brew services start mongodb-community
  ```
- **Linux (Ubuntu)**:
  ```bash
  wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
  echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
  sudo apt-get update
  sudo apt-get install -y mongodb-org
  sudo systemctl start mongod
  ```

**Option 2: MongoDB Atlas (Cloud)**

1. Create free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster (M0)
3. Create database user
4. Whitelist your IP (or 0.0.0.0/0 for development)
5. Get connection string

**Verify Installation** (Local):
```bash
mongosh  # or mongo
# Should connect to MongoDB shell
```

#### Git

**Installation**:

- **Windows**: Download from [git-scm.com](https://git-scm.com/)
- **Mac**: Included with Xcode Command Line Tools or via Homebrew
  ```bash
  brew install git
  ```
- **Linux**:
  ```bash
  sudo apt-get install git
  ```

**Verify Installation**:
```bash
git --version
```

### Optional Software

#### Docker and Docker Compose

For containerized deployment (recommended for production-like environment).

**Installation**:

- **Windows/Mac**: Download [Docker Desktop](https://www.docker.com/products/docker-desktop)
- **Linux**:
  ```bash
  # Docker
  curl -fsSL https://get.docker.com -o get-docker.sh
  sudo sh get-docker.sh
  
  # Docker Compose
  sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
  sudo chmod +x /usr/local/bin/docker-compose
  ```

**Verify Installation**:
```bash
docker --version
docker-compose --version
```

## Installation Methods

Choose one of the following methods:

### Method 1: Docker Compose (Easiest)

Best for: Quick setup, production-like environment

```bash
# Clone repository
git clone <repository-url>
cd expense-tracker-ai

# Copy environment file
cp .env.production.example .env

# Edit .env and set JWT_SECRET
nano .env  # or use your preferred editor

# Start all services
docker-compose up --build
```

**Pros**: 
- One command to start everything
- Consistent environment
- No manual dependency installation

**Cons**: 
- Requires Docker
- Slower startup time
- More resource intensive

### Method 2: Manual Setup (Most Control)

Best for: Development, learning, customization

Follow the [Detailed Setup Steps](#detailed-setup-steps) below.

**Pros**: 
- Full control over each service
- Faster iteration during development
- Better for debugging

**Cons**: 
- More setup steps
- Need to manage multiple terminals
- Platform-specific issues

## Detailed Setup Steps

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone <repository-url>
cd expense-tracker-ai

# Verify structure
ls -la
# Should see: client/, server/, ml-service/, README.md, etc.
```

### Step 2: Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# This will install:
# - express, mongoose, jsonwebtoken, bcrypt
# - TypeScript and type definitions
# - Testing libraries (jest, fast-check)
# - Development tools (nodemon, ts-node)

# Copy environment file
cp .env.example .env

# Edit .env file
nano .env  # or code .env, vim .env, etc.
```

**Configure Backend Environment** (`server/.env`):

```bash
# Database connection
MONGODB_URI=mongodb://localhost:27017/expense-tracker
# For MongoDB Atlas, use:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/expense-tracker?retryWrites=true&w=majority

# Generate a secure JWT secret (run this command):
# node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
JWT_SECRET=your_generated_secret_here

# ML Service URL
ML_SERVICE_URL=http://localhost:8000

# Server configuration
PORT=5000
NODE_ENV=development

# CORS (for frontend)
CORS_ORIGIN=http://localhost:3000
```

**Start Backend**:

```bash
# Development mode (auto-reload)
npm run dev

# Or production mode
npm run build
npm start
```

**Verify Backend**:
```bash
# In a new terminal
curl http://localhost:5000/health
# Should return: {"status":"ok",...}
```

### Step 3: Frontend Setup

```bash
# Navigate to client directory (from project root)
cd client

# Install dependencies
npm install

# This will install:
# - react, react-dom, react-router-dom
# - axios for API calls
# - recharts for visualizations
# - tailwindcss for styling
# - vite for build tooling

# Copy environment file
cp .env.example .env

# Edit .env file
nano .env
```

**Configure Frontend Environment** (`client/.env`):

```bash
# Backend API URL
VITE_API_URL=http://localhost:5000

# Environment
VITE_ENV=development
```

**Start Frontend**:

```bash
# Development mode
npm run dev

# The app will open at http://localhost:3000
```

**Verify Frontend**:
- Open http://localhost:3000 in your browser
- You should see the login/register page

### Step 4: ML Service Setup

```bash
# Navigate to ml-service directory (from project root)
cd ml-service

# Create virtual environment
python -m venv venv
# or: python3 -m venv venv

# Activate virtual environment
# On Linux/Mac:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Your prompt should now show (venv)

# Upgrade pip
pip install --upgrade pip

# Install dependencies
pip install -r requirements.txt

# This will install:
# - fastapi, uvicorn
# - pandas, numpy, scikit-learn
# - pydantic for validation
# - pytest, hypothesis for testing

# Copy environment file
cp .env.example .env

# Edit .env file (optional, defaults are fine)
nano .env
```

**Configure ML Service Environment** (`ml-service/.env`):

```bash
# Model storage path
MODEL_PATH=./models

# Server port
PORT=8000

# Logging level
LOG_LEVEL=info
```

**Start ML Service**:

```bash
# Make sure virtual environment is activated
# Development mode (auto-reload)
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Or simply:
python main.py
```

**Verify ML Service**:
```bash
# In a new terminal
curl http://localhost:8000/health
# Should return: {"status":"ok",...}

# Check API docs
# Open http://localhost:8000/docs in browser
```

### Step 5: Database Setup

#### For Local MongoDB

```bash
# Start MongoDB (if not already running)
# Mac (Homebrew):
brew services start mongodb-community

# Linux (systemd):
sudo systemctl start mongod

# Windows: MongoDB should start automatically as a service

# Verify MongoDB is running
mongosh
# or: mongo

# In MongoDB shell:
show dbs
use expense-tracker
# Database will be created automatically when first data is inserted
```

#### For MongoDB Atlas

1. Log in to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Select your cluster
3. Click "Connect"
4. Choose "Connect your application"
5. Copy the connection string
6. Replace `<password>` with your database user password
7. Update `MONGODB_URI` in `server/.env`

### Step 6: Verify Complete Setup

With all services running, verify the complete system:

**1. Check All Services**:

```bash
# Backend
curl http://localhost:5000/health

# ML Service
curl http://localhost:8000/health

# Frontend
# Open http://localhost:3000 in browser
```

**2. Test User Registration**:

```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

**3. Test Login**:

```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123"
  }'
```

Save the returned token for testing protected endpoints.

**4. Test Frontend**:

- Open http://localhost:3000
- Register a new account
- Login
- Add some expenses
- Set a budget
- View dashboard

## Configuration

### Port Configuration

If default ports are in use, you can change them:

**Backend** (`server/.env`):
```bash
PORT=5001  # Change from 5000
```

**Frontend** (`client/vite.config.ts`):
```typescript
export default defineConfig({
  server: {
    port: 3001  // Change from 3000
  }
})
```

**ML Service** (`ml-service/.env`):
```bash
PORT=8001  # Change from 8000
```

Remember to update URLs in dependent services!

### CORS Configuration

For production or different domains:

**Backend** (`server/.env`):
```bash
CORS_ORIGIN=https://your-frontend-domain.com
```

### Database Configuration

**Connection Pooling** (`server/src/config/database.ts`):
```typescript
mongoose.connect(process.env.MONGODB_URI!, {
  maxPoolSize: 10,
  minPoolSize: 5,
  socketTimeoutMS: 45000,
});
```

## Verification

### Health Checks

All services provide health check endpoints:

```bash
# Backend
curl http://localhost:5000/health

# ML Service
curl http://localhost:8000/health
```

### Running Tests

**Backend Tests**:
```bash
cd server
npm test
```

**Frontend Tests**:
```bash
cd client
npm test
```

**ML Service Tests**:
```bash
cd ml-service
source venv/bin/activate
pytest
```

### Checking Logs

**Backend**:
- Logs appear in terminal where `npm run dev` is running
- Check for database connection success
- Check for ML service connection

**Frontend**:
- Check browser console (F12)
- Look for API connection errors

**ML Service**:
- Logs appear in terminal where service is running
- Check for model loading messages

## Troubleshooting

### Common Issues

#### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::5000`

**Solution**:
```bash
# Find process using port
# Linux/Mac:
lsof -i :5000
# Windows:
netstat -ano | findstr :5000

# Kill process
# Linux/Mac:
kill -9 <PID>
# Windows:
taskkill /PID <PID> /F

# Or change port in .env file
```

#### MongoDB Connection Failed

**Error**: `MongooseServerSelectionError: connect ECONNREFUSED`

**Solutions**:

1. **Check if MongoDB is running**:
   ```bash
   # Mac:
   brew services list | grep mongodb
   
   # Linux:
   sudo systemctl status mongod
   
   # Windows: Check Services app
   ```

2. **Start MongoDB**:
   ```bash
   # Mac:
   brew services start mongodb-community
   
   # Linux:
   sudo systemctl start mongod
   ```

3. **Check connection string**:
   - Verify `MONGODB_URI` in `server/.env`
   - For Atlas, ensure IP is whitelisted
   - For Atlas, verify username/password

#### Python Virtual Environment Issues

**Error**: `command not found: python`

**Solution**:
```bash
# Try python3 instead
python3 -m venv venv

# Or install Python
# See Prerequisites section
```

**Error**: `No module named 'fastapi'`

**Solution**:
```bash
# Ensure virtual environment is activated
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows

# Reinstall dependencies
pip install -r requirements.txt
```

#### CORS Errors in Browser

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:

1. Check `CORS_ORIGIN` in `server/.env`:
   ```bash
   CORS_ORIGIN=http://localhost:3000
   ```

2. Restart backend server after changing .env

3. Clear browser cache

#### JWT Token Errors

**Error**: `JsonWebTokenError: invalid signature`

**Solution**:

1. Ensure `JWT_SECRET` is set in `server/.env`
2. Generate a new secret:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```
3. Restart backend server
4. Clear localStorage in browser (F12 → Application → Local Storage)

#### ML Service Not Responding

**Error**: `ECONNREFUSED` when calling ML endpoints

**Solutions**:

1. **Check if ML service is running**:
   ```bash
   curl http://localhost:8000/health
   ```

2. **Verify ML_SERVICE_URL in backend**:
   ```bash
   # In server/.env
   ML_SERVICE_URL=http://localhost:8000
   ```

3. **Check ML service logs** for errors

4. **Restart ML service**:
   ```bash
   cd ml-service
   source venv/bin/activate
   python main.py
   ```

### Getting Help

If you encounter issues not covered here:

1. Check the [README.md](./README.md) for general information
2. Review [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment-specific issues
3. Check existing GitHub issues
4. Open a new issue with:
   - Error message
   - Steps to reproduce
   - Your environment (OS, Node version, Python version)
   - Relevant logs

## Next Steps

After successful setup:

1. **Explore the Application**:
   - Register an account
   - Add expenses
   - Set a budget
   - View analytics

2. **Add Test Data**:
   - Add expenses for multiple months
   - Try different categories
   - Test AI predictions (need 3+ months of data)

3. **Review Documentation**:
   - [API Documentation](./API_DOCUMENTATION.md)
   - [Architecture Guide](./ARCHITECTURE.md)

4. **Run Tests**:
   - Backend: `cd server && npm test`
   - Frontend: `cd client && npm test`
   - ML Service: `cd ml-service && pytest`

5. **Start Development**:
   - Review the codebase
   - Make changes
   - Run tests
   - Submit pull requests

6. **Deploy to Production**:
   - See [DEPLOYMENT.md](./DEPLOYMENT.md)
   - Set up MongoDB Atlas
   - Deploy to Railway/Render/Vercel

## Development Workflow

### Daily Development

```bash
# Terminal 1: Backend
cd server
npm run dev

# Terminal 2: Frontend
cd client
npm run dev

# Terminal 3: ML Service
cd ml-service
source venv/bin/activate
python main.py

# Terminal 4: MongoDB (if local)
mongosh
```

### Making Changes

1. Make code changes
2. Services auto-reload (nodemon, vite, uvicorn --reload)
3. Test in browser
4. Run tests
5. Commit changes

### Before Committing

```bash
# Run all tests
cd server && npm test
cd ../client && npm test
cd ../ml-service && pytest

# Check for TypeScript errors
cd server && npm run build
cd ../client && npm run build

# Format code (if configured)
npm run format
```

---

**You're all set!** Start building amazing features for the expense tracker. 🚀
