# Environment Variables Reference

Complete reference for all environment variables used across the Smart Expense Tracker + AI Budget Advisor services.

## Table of Contents

1. [Backend Environment Variables](#backend-environment-variables)
2. [Frontend Environment Variables](#frontend-environment-variables)
3. [ML Service Environment Variables](#ml-service-environment-variables)
4. [Docker Compose Environment Variables](#docker-compose-environment-variables)
5. [Security Best Practices](#security-best-practices)
6. [Environment-Specific Configurations](#environment-specific-configurations)

---

## Backend Environment Variables

Location: `server/.env`

### Required Variables

#### MONGODB_URI

**Description**: MongoDB connection string

**Format**: 
- Local: `mongodb://localhost:27017/expense-tracker`
- Atlas: `mongodb+srv://username:password@cluster.mongodb.net/expense-tracker?retryWrites=true&w=majority`

**Example**:
```bash
# Local MongoDB
MONGODB_URI=mongodb://localhost:27017/expense-tracker

# MongoDB Atlas
MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.mongodb.net/expense-tracker?retryWrites=true&w=majority

# Docker Compose
MONGODB_URI=mongodb://admin:password@mongodb:27017/expense-tracker?authSource=admin
```

**Notes**:
- For Atlas, replace `username`, `password`, and `cluster` with your values
- For Docker, use service name (`mongodb`) instead of `localhost`
- Include `authSource=admin` for Docker MongoDB with authentication

---

#### JWT_SECRET

**Description**: Secret key for signing JWT tokens

**Format**: Base64 string, minimum 32 characters

**Example**:
```bash
JWT_SECRET=oACzfeW94QVpoYFGoYb6b2NhfWIIvSfrGpQ4S8J9Eek=
```

**How to Generate**:
```bash
# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# OpenSSL
openssl rand -base64 32

# Python
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

**Security**:
- Never commit this to version control
- Use different secrets for dev/staging/production
- Rotate periodically (requires re-login for all users)
- Minimum 32 characters for security

---

#### ML_SERVICE_URL

**Description**: URL of the ML service for predictions and advice

**Format**: HTTP/HTTPS URL

**Example**:
```bash
# Local development
ML_SERVICE_URL=http://localhost:8000

# Docker Compose
ML_SERVICE_URL=http://ml-service:8000

# Production
ML_SERVICE_URL=https://ml-service.your-domain.com
```

**Notes**:
- Use service name in Docker Compose
- Use HTTPS in production
- No trailing slash

---

### Optional Variables

#### PORT

**Description**: Port for the backend server to listen on

**Default**: `5000`

**Example**:
```bash
PORT=5000
```

**Notes**:
- Change if port 5000 is in use
- Update frontend `VITE_API_URL` if changed
- Some platforms (Railway, Render) set this automatically

---

#### NODE_ENV

**Description**: Environment mode

**Values**: `development`, `production`, `test`

**Default**: `development`

**Example**:
```bash
NODE_ENV=production
```

**Effects**:
- `development`: Verbose logging, detailed errors
- `production`: Minimal logging, sanitized errors
- `test`: Test database, mock services

---

#### CORS_ORIGIN

**Description**: Allowed origin for CORS requests

**Format**: URL or comma-separated URLs

**Example**:
```bash
# Single origin
CORS_ORIGIN=http://localhost:3000

# Multiple origins
CORS_ORIGIN=http://localhost:3000,https://app.your-domain.com

# Allow all (NOT recommended for production)
CORS_ORIGIN=*
```

**Security**:
- Always specify exact origins in production
- Never use `*` in production
- Include protocol (http/https)

---

#### LOG_LEVEL

**Description**: Logging verbosity level

**Values**: `error`, `warn`, `info`, `debug`

**Default**: `info`

**Example**:
```bash
LOG_LEVEL=info
```

---

### Complete Backend .env Example

```bash
# Database
MONGODB_URI=mongodb://localhost:27017/expense-tracker

# Authentication
JWT_SECRET=oACzfeW94QVpoYFGoYb6b2NhfWIIvSfrGpQ4S8J9Eek=

# ML Service
ML_SERVICE_URL=http://localhost:8000

# Server Configuration
PORT=5000
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000

# Logging
LOG_LEVEL=info
```

---

## Frontend Environment Variables

Location: `client/.env`

### Required Variables

#### VITE_API_URL

**Description**: Backend API base URL

**Format**: HTTP/HTTPS URL

**Example**:
```bash
# Local development
VITE_API_URL=http://localhost:5000

# Production
VITE_API_URL=https://api.your-domain.com
```

**Notes**:
- Must match backend URL
- No trailing slash
- Use HTTPS in production
- Vite requires `VITE_` prefix for client-side variables

---

### Optional Variables

#### VITE_ENV

**Description**: Environment mode for frontend

**Values**: `development`, `production`

**Default**: `development`

**Example**:
```bash
VITE_ENV=production
```

**Effects**:
- `development`: Source maps, verbose errors
- `production`: Minified, optimized build

---

### Complete Frontend .env Example

```bash
# API Configuration
VITE_API_URL=http://localhost:5000

# Environment
VITE_ENV=development
```

---

## ML Service Environment Variables

Location: `ml-service/.env`

### Optional Variables

#### MODEL_PATH

**Description**: Directory for storing trained ML models

**Format**: File system path

**Default**: `./models`

**Example**:
```bash
# Local development
MODEL_PATH=./models

# Docker
MODEL_PATH=/app/models

# Absolute path
MODEL_PATH=/var/ml-models
```

**Notes**:
- Directory must be writable
- Models are cached here
- Ensure persistence in Docker (use volumes)

---

#### PORT

**Description**: Port for ML service to listen on

**Default**: `8000`

**Example**:
```bash
PORT=8000
```

**Notes**:
- Change if port 8000 is in use
- Update backend `ML_SERVICE_URL` if changed

---

#### LOG_LEVEL

**Description**: Logging verbosity level

**Values**: `ERROR`, `WARNING`, `INFO`, `DEBUG`

**Default**: `INFO`

**Example**:
```bash
LOG_LEVEL=INFO
```

---

### Complete ML Service .env Example

```bash
# Model Configuration
MODEL_PATH=./models

# Server Configuration
PORT=8000

# Logging
LOG_LEVEL=INFO
```

---

## Docker Compose Environment Variables

Location: `.env` (root directory)

Used by `docker-compose.yml` and `docker-compose.prod.yml`

### Required Variables

#### MONGODB_URI

**Description**: MongoDB connection string for backend

**Example**:
```bash
MONGODB_URI=mongodb://admin:password@mongodb:27017/expense-tracker?authSource=admin
```

---

#### JWT_SECRET

**Description**: JWT secret for backend

**Example**:
```bash
JWT_SECRET=your_generated_secret_here
```

---

### Optional Variables

#### MONGO_INITDB_ROOT_USERNAME

**Description**: MongoDB root username

**Default**: `admin`

**Example**:
```bash
MONGO_INITDB_ROOT_USERNAME=admin
```

---

#### MONGO_INITDB_ROOT_PASSWORD

**Description**: MongoDB root password

**Default**: `password`

**Example**:
```bash
MONGO_INITDB_ROOT_PASSWORD=secure_password_here
```

**Security**:
- Change default password
- Use strong password in production

---

#### CORS_ORIGIN

**Description**: Allowed CORS origin

**Example**:
```bash
CORS_ORIGIN=http://localhost:3000
```

---

### Complete Docker Compose .env Example

```bash
# MongoDB Configuration
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=secure_password_here
MONGODB_URI=mongodb://admin:secure_password_here@mongodb:27017/expense-tracker?authSource=admin

# Backend Configuration
JWT_SECRET=oACzfeW94QVpoYFGoYb6b2NhfWIIvSfrGpQ4S8J9Eek=
ML_SERVICE_URL=http://ml-service:8000
CORS_ORIGIN=http://localhost:3000
NODE_ENV=production

# Frontend Configuration
VITE_API_URL=http://localhost:5000
```

---

## Security Best Practices

### 1. Never Commit Secrets

**Bad**:
```bash
# .env committed to Git
JWT_SECRET=my_secret_key
```

**Good**:
```bash
# .env in .gitignore
# .env.example with placeholders
JWT_SECRET=<generate_secure_secret>
```

### 2. Use Strong Secrets

**Bad**:
```bash
JWT_SECRET=secret123
```

**Good**:
```bash
JWT_SECRET=oACzfeW94QVpoYFGoYb6b2NhfWIIvSfrGpQ4S8J9Eek=
```

### 3. Different Secrets Per Environment

```bash
# Development
JWT_SECRET=dev_secret_here

# Staging
JWT_SECRET=staging_secret_here

# Production
JWT_SECRET=prod_secret_here
```

### 4. Rotate Secrets Regularly

- Change JWT_SECRET every 3-6 months
- Change database passwords annually
- Update after security incidents

### 5. Use Environment-Specific Files

```bash
.env.development
.env.staging
.env.production
```

### 6. Validate Environment Variables

Add validation in your application:

```typescript
// server/src/config/env.ts
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is required');
}

if (process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters');
}
```

---

## Environment-Specific Configurations

### Development

```bash
# Backend
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=dev_secret_minimum_32_characters_long
ML_SERVICE_URL=http://localhost:8000
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=debug

# Frontend
VITE_API_URL=http://localhost:5000
VITE_ENV=development

# ML Service
MODEL_PATH=./models
PORT=8000
LOG_LEVEL=DEBUG
```

### Staging

```bash
# Backend
MONGODB_URI=mongodb+srv://staging_user:password@staging-cluster.mongodb.net/expense-tracker
JWT_SECRET=staging_secret_minimum_32_characters_long
ML_SERVICE_URL=https://ml-staging.your-domain.com
PORT=5000
NODE_ENV=production
CORS_ORIGIN=https://staging.your-domain.com
LOG_LEVEL=info

# Frontend
VITE_API_URL=https://api-staging.your-domain.com
VITE_ENV=production

# ML Service
MODEL_PATH=/app/models
PORT=8000
LOG_LEVEL=INFO
```

### Production

```bash
# Backend
MONGODB_URI=mongodb+srv://prod_user:secure_password@prod-cluster.mongodb.net/expense-tracker
JWT_SECRET=production_secret_minimum_32_characters_long
ML_SERVICE_URL=https://ml.your-domain.com
PORT=5000
NODE_ENV=production
CORS_ORIGIN=https://app.your-domain.com
LOG_LEVEL=warn

# Frontend
VITE_API_URL=https://api.your-domain.com
VITE_ENV=production

# ML Service
MODEL_PATH=/app/models
PORT=8000
LOG_LEVEL=WARNING
```

---

## Platform-Specific Notes

### Vercel (Frontend)

Add environment variables in Vercel dashboard:
- Settings → Environment Variables
- Add `VITE_API_URL`
- Set for Production, Preview, and Development

### Railway (Backend/ML Service)

Add environment variables in Railway dashboard:
- Select service
- Variables tab
- Add all required variables
- Railway auto-sets `PORT`

### Render (Backend/ML Service)

Add environment variables in Render dashboard:
- Service → Environment
- Add all required variables
- Render auto-sets `PORT`

### MongoDB Atlas

Connection string format:
```bash
mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority
```

Get from:
- Cluster → Connect → Connect your application
- Copy connection string
- Replace `<password>` and `<database>`

---

## Troubleshooting

### "JWT_SECRET is not defined"

**Solution**: Set `JWT_SECRET` in `server/.env`

### "Cannot connect to MongoDB"

**Solutions**:
1. Check `MONGODB_URI` format
2. Verify MongoDB is running (local)
3. Check IP whitelist (Atlas)
4. Verify credentials

### "CORS error in browser"

**Solutions**:
1. Set `CORS_ORIGIN` in backend `.env`
2. Match frontend URL exactly
3. Include protocol (http/https)
4. Restart backend after changing

### "ML Service unavailable"

**Solutions**:
1. Check `ML_SERVICE_URL` in backend `.env`
2. Verify ML service is running
3. Check network connectivity
4. Verify port is correct

---

## Checklist

Before deploying, ensure:

- [ ] All required variables are set
- [ ] JWT_SECRET is strong (32+ characters)
- [ ] MongoDB credentials are secure
- [ ] CORS_ORIGIN matches frontend URL
- [ ] ML_SERVICE_URL is correct
- [ ] NODE_ENV is set to `production`
- [ ] No secrets in version control
- [ ] .env files are in .gitignore
- [ ] Environment variables set in deployment platform
- [ ] HTTPS URLs in production

---

## Additional Resources

- [Backend .env.example](./server/.env.example)
- [Frontend .env.example](./client/.env.example)
- [ML Service .env.example](./ml-service/.env.example)
- [Docker Compose .env.example](./.env.production.example)
- [Deployment Guide](./DEPLOYMENT.md)
- [Setup Guide](./SETUP_GUIDE.md)

---

**Keep your environment variables secure!** 🔒
