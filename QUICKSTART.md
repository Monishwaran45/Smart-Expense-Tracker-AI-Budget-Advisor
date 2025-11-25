# Quick Start Guide

Get the Expense Tracker application running in under 5 minutes!

## Prerequisites

- Docker and Docker Compose installed
- Git installed

## Option 1: Docker Compose (Recommended)

### Step 1: Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd expense-tracker

# Copy environment file
cp .env.production.example .env
```

### Step 2: Configure Environment

Edit `.env` file with minimum required values:

```bash
# Generate a JWT secret
JWT_SECRET=your_generated_secret_here

# For local testing, use these defaults:
MONGODB_URI=mongodb://admin:password@mongodb:27017/expense-tracker?authSource=admin
CORS_ORIGIN=http://localhost:3000
```

### Step 3: Start Services

```bash
# Start all services (backend, ML service, MongoDB)
docker-compose up --build
```

Wait for services to start (30-60 seconds). You should see:
- ✓ MongoDB running on port 27017
- ✓ Backend API running on port 5000
- ✓ ML Service running on port 8000

### Step 4: Verify Services

Open a new terminal and check health:

```bash
# Check backend
curl http://localhost:5000/health

# Check ML service
curl http://localhost:8000/health
```

Both should return `{"status":"ok",...}`

### Step 5: Start Frontend

```bash
# In a new terminal
cd client
npm install
npm run dev
```

Frontend will be available at http://localhost:3000

### Step 6: Test the Application

1. Open http://localhost:3000
2. Register a new account
3. Add some expenses
4. Set a budget
5. View dashboard analytics
6. Check AI predictions (need 3+ months of data)

## Option 2: Manual Setup

### Backend

```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run dev
```

### ML Service

```bash
cd ml-service
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
python main.py
```

### Frontend

```bash
cd client
npm install
npm run dev
```

## Common Issues

### Port Already in Use

If ports 5000, 8000, or 27017 are in use:

```bash
# Stop existing services
docker-compose down

# Or change ports in docker-compose.yml
```

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
docker ps

# View MongoDB logs
docker-compose logs mongodb
```

### CORS Errors

Make sure `CORS_ORIGIN` in `.env` matches your frontend URL:
- Development: `http://localhost:3000`
- Production: Your actual frontend domain

## Next Steps

- Read [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment
- Check [README.md](./README.md) for detailed documentation
- Review API endpoints in the main README

## Stopping Services

```bash
# Stop Docker Compose services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

## Helper Scripts

Use the deployment helper scripts for common tasks:

**Linux/Mac:**
```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh help
```

**Windows:**
```bash
scripts\deploy.bat help
```

## Getting Help

- Check service logs: `docker-compose logs -f`
- Verify environment variables in `.env`
- Ensure all prerequisites are installed
- Review [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section

---

**Ready to deploy to production?** See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive deployment instructions.
