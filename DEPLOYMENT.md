# Deployment Guide - Smart Expense Tracker + AI Budget Advisor

This guide provides comprehensive instructions for deploying the Expense Tracker application in various environments.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Environment Variables](#environment-variables)
4. [Local Development with Docker](#local-development-with-docker)
5. [Production Deployment](#production-deployment)
6. [MongoDB Atlas Setup](#mongodb-atlas-setup)
7. [Deployment Platforms](#deployment-platforms)
8. [Health Checks and Monitoring](#health-checks-and-monitoring)
9. [Troubleshooting](#troubleshooting)

## Architecture Overview

The application consists of three main services:

- **Frontend**: React application (deployed separately on Vercel/Netlify)
- **Backend**: Node.js/Express API server (port 5000)
- **ML Service**: Python/FastAPI machine learning service (port 8000)
- **Database**: MongoDB (MongoDB Atlas for production)

## Prerequisites

### For Docker Deployment
- Docker Engine 20.10+
- Docker Compose 2.0+

### For Manual Deployment
- Node.js 18+
- Python 3.9+
- MongoDB 6.0+
- npm or yarn
- pip

## Environment Variables

### Backend Service (.env)

```bash
# Database
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expense-tracker?retryWrites=true&w=majority

# Authentication
JWT_SECRET=<generate_strong_random_secret_minimum_32_characters>

# Services
ML_SERVICE_URL=https://your-ml-service-url.com
PORT=5000

# Environment
NODE_ENV=production

# CORS
CORS_ORIGIN=https://your-frontend-domain.com
```

**Important Security Notes:**
- Generate a strong JWT_SECRET using: `openssl rand -base64 32`
- Never commit .env files to version control
- Use different secrets for each environment

### ML Service (.env)

```bash
# Model Configuration
MODEL_PATH=/app/models

# Logging
LOG_LEVEL=info

# Server
PORT=8000
```

### Frontend (.env)

```bash
REACT_APP_API_URL=https://your-backend-api-url.com
REACT_APP_ENV=production
```

## Local Development with Docker

### Quick Start

1. Clone the repository:
```bash
git clone <repository-url>
cd expense-tracker
```

2. Create a `.env` file in the root directory:
```bash
# Copy from example
cp server/.env.example .env

# Edit with your values
MONGO_USERNAME=admin
MONGO_PASSWORD=password
JWT_SECRET=your_local_jwt_secret
CORS_ORIGIN=http://localhost:3000
```

3. Build and start all services:
```bash
docker-compose up --build
```

4. Access the services:
- Backend API: http://localhost:5000
- ML Service: http://localhost:8000
- MongoDB: localhost:27017

5. Stop the services:
```bash
docker-compose down
```

6. Stop and remove volumes (clean slate):
```bash
docker-compose down -v
```

### Development Workflow

For active development, you may want to run services individually:

```bash
# Start only database
docker-compose up mongodb

# Run backend locally
cd server
npm install
npm run dev

# Run ML service locally
cd ml-service
pip install -r requirements.txt
uvicorn main:app --reload

# Run frontend locally
cd client
npm install
npm run dev
```

## Production Deployment

### Building Docker Images

1. Build backend image:
```bash
cd server
docker build -t expense-tracker-backend:latest .
```

2. Build ML service image:
```bash
cd ml-service
docker build -t expense-tracker-ml:latest .
```

3. Test images locally:
```bash
docker run -p 5000:5000 --env-file .env expense-tracker-backend:latest
docker run -p 8000:8000 expense-tracker-ml:latest
```

## MongoDB Atlas Setup

### Step 1: Create Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up or log in
3. Create a new cluster (Free tier available)
4. Choose your cloud provider and region
5. Wait for cluster to be created (2-5 minutes)

### Step 2: Configure Database Access

1. Go to "Database Access" in the left sidebar
2. Click "Add New Database User"
3. Choose authentication method (Password recommended)
4. Create username and strong password
5. Set user privileges to "Read and write to any database"
6. Click "Add User"

### Step 3: Configure Network Access

1. Go to "Network Access" in the left sidebar
2. Click "Add IP Address"
3. For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. For production: Add specific IP addresses of your servers
5. Click "Confirm"

### Step 4: Get Connection String

1. Go to "Database" in the left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your database user password
6. Replace `<dbname>` with `expense-tracker`

Example connection string:
```
mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/expense-tracker?retryWrites=true&w=majority
```

### Step 5: Test Connection

```bash
# Using mongosh
mongosh "mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/expense-tracker"

# Or test from your application
MONGODB_URI="mongodb+srv://..." node -e "require('./src/config/database.js')"
```

## Deployment Platforms

### Option 1: Railway

**Backend Deployment:**

1. Install Railway CLI:
```bash
npm install -g @railway/cli
```

2. Login and initialize:
```bash
railway login
railway init
```

3. Deploy backend:
```bash
cd server
railway up
```

4. Set environment variables in Railway dashboard:
- MONGODB_URI
- JWT_SECRET
- ML_SERVICE_URL
- CORS_ORIGIN
- NODE_ENV=production

**ML Service Deployment:**

1. Create new Railway project for ML service
2. Deploy:
```bash
cd ml-service
railway up
```

3. Note the deployed URL for ML_SERVICE_URL in backend

### Option 2: Render

**Backend Deployment:**

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New +" → "Web Service"
3. Connect your repository
4. Configure:
   - Name: expense-tracker-backend
   - Environment: Docker
   - Dockerfile Path: server/Dockerfile
   - Instance Type: Free or Starter
5. Add environment variables
6. Click "Create Web Service"

**ML Service Deployment:**

1. Create another Web Service
2. Configure:
   - Name: expense-tracker-ml
   - Environment: Docker
   - Dockerfile Path: ml-service/Dockerfile
3. Click "Create Web Service"

### Option 3: Vercel (Frontend Only)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy frontend:
```bash
cd client
vercel --prod
```

3. Set environment variables in Vercel dashboard:
- REACT_APP_API_URL
- REACT_APP_ENV=production

### Option 4: AWS ECS (Advanced)

For production-grade deployment with auto-scaling:

1. Push images to ECR
2. Create ECS cluster
3. Define task definitions
4. Create services
5. Configure load balancer
6. Set up auto-scaling policies

(Detailed AWS instructions available in separate AWS_DEPLOYMENT.md)

## Health Checks and Monitoring

### Health Check Endpoints

**Backend:**
```bash
curl http://localhost:5000/health
# Response: {"status":"ok","message":"Server is running"}
```

**ML Service:**
```bash
curl http://localhost:8000/health
# Response: {"status":"ok","message":"ML Service is running"}
```

### Docker Health Checks

Both Dockerfiles include health check configurations:

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3
```

Check container health:
```bash
docker ps
# Look for "healthy" status
```

### Monitoring Recommendations

1. **Application Monitoring:**
   - Use PM2 for Node.js process management
   - Implement logging with Winston or Pino
   - Set up error tracking with Sentry

2. **Infrastructure Monitoring:**
   - Use platform-specific monitoring (Railway, Render dashboards)
   - Set up uptime monitoring with UptimeRobot or Pingdom
   - Monitor MongoDB Atlas metrics

3. **Alerts:**
   - Set up alerts for service downtime
   - Monitor API response times
   - Track error rates

## Troubleshooting

### Common Issues

**1. MongoDB Connection Failed**

```bash
# Check connection string format
# Ensure IP whitelist includes your server
# Verify username/password are correct
# Check if cluster is active
```

**2. CORS Errors**

```bash
# Verify CORS_ORIGIN matches your frontend URL
# Check if protocol (http/https) matches
# Ensure no trailing slashes in URLs
```

**3. ML Service Unavailable**

```bash
# Check if ML service is running
# Verify ML_SERVICE_URL in backend .env
# Check network connectivity between services
# Review ML service logs
```

**4. JWT Token Issues**

```bash
# Ensure JWT_SECRET is set and consistent
# Check token expiration (default 7 days)
# Verify Authorization header format: "Bearer <token>"
```

**5. Docker Build Failures**

```bash
# Clear Docker cache
docker system prune -a

# Rebuild without cache
docker-compose build --no-cache

# Check Dockerfile syntax
# Verify all dependencies are in package.json/requirements.txt
```

### Viewing Logs

**Docker Compose:**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f ml-service
```

**Individual Containers:**
```bash
docker logs <container-id> -f
```

**Production Platforms:**
- Railway: View logs in dashboard or use `railway logs`
- Render: View logs in service dashboard
- Vercel: View function logs in dashboard

### Performance Optimization

1. **Database Indexing:**
```javascript
// Ensure indexes are created on frequently queried fields
db.expenses.createIndex({ userId: 1, date: -1 })
db.budgets.createIndex({ userId: 1 })
```

2. **Caching:**
- Implement Redis for API response caching
- Cache ML predictions for 24 hours
- Use CDN for frontend static assets

3. **Connection Pooling:**
- MongoDB connection pool size: 10-50
- Keep-alive connections for ML service

## Security Checklist

- [ ] Strong JWT_SECRET (minimum 32 characters)
- [ ] HTTPS enabled for all services
- [ ] CORS configured with specific origins
- [ ] MongoDB authentication enabled
- [ ] IP whitelist configured for database
- [ ] Environment variables not committed to git
- [ ] Rate limiting enabled on API endpoints
- [ ] Input validation on all endpoints
- [ ] Error messages don't expose sensitive info
- [ ] Regular security updates for dependencies

## Backup and Recovery

### Database Backups

**MongoDB Atlas:**
- Automatic backups enabled by default
- Configure backup schedule in Atlas dashboard
- Test restore procedure regularly

**Manual Backup:**
```bash
mongodump --uri="mongodb+srv://..." --out=./backup
```

**Restore:**
```bash
mongorestore --uri="mongodb+srv://..." ./backup
```

## Scaling Considerations

### Horizontal Scaling

- Backend: Stateless design allows multiple instances
- ML Service: Can run multiple instances with load balancer
- Database: MongoDB Atlas auto-scaling available

### Vertical Scaling

- Increase instance size on hosting platform
- Optimize database queries and indexes
- Implement caching layer

## Support and Maintenance

### Regular Maintenance Tasks

1. Update dependencies monthly
2. Review and rotate secrets quarterly
3. Monitor disk space and database size
4. Review application logs for errors
5. Test backup and restore procedures
6. Update documentation as needed

### Getting Help

- Check application logs first
- Review this deployment guide
- Check platform-specific documentation
- Open issue on GitHub repository

---

**Last Updated:** November 2025
**Version:** 1.0.0
