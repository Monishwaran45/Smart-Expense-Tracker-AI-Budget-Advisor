import { describe, test, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import fc from 'fast-check';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/index.js';
import User from '../src/models/User.js';
import Expense from '../src/models/Expense.js';
import Budget from '../src/models/Budget.js';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
  // Disconnect any existing connection first
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
  await Expense.deleteMany({});
  await Budget.deleteMany({});
});

// Helper function to create a user and get token
async function createUserAndGetToken(userData: { name: string; email: string; password: string }) {
  await User.deleteOne({ email: userData.email });
  const registerResponse = await request(app)
    .post('/auth/register')
    .send(userData);
  return registerResponse.body.data.token;
}

// Feature: expense-tracker-ai, Property 34: Input validation errors
describe('Property 34: Input validation errors', () => {
  test('for any invalid input data, the system should return specific error messages indicating which field failed validation', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.emailAddress().filter(email => /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)),
          password: fc.string({ minLength: 8, maxLength: 50 }).filter(s => s.length >= 8 && /\S/.test(s)),
        }),
        async (userData) => {
          const token = await createUserAndGetToken(userData);

          // Test 1: Invalid expense amount (negative)
          const invalidAmountResponse = await request(app)
            .post('/expense/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
              amount: -10,
              category: 'Food',
              date: new Date().toISOString(),
              description: 'Test expense',
            });

          expect(invalidAmountResponse.status).toBe(400);
          expect(invalidAmountResponse.body.success).toBe(false);
          expect(invalidAmountResponse.body.error.code).toBe('VALIDATION_ERROR');
          expect(invalidAmountResponse.body.error.message).toBeDefined();
          expect(invalidAmountResponse.body.error.field).toBe('amount');

          // Test 2: Invalid category
          const invalidCategoryResponse = await request(app)
            .post('/expense/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
              amount: 100,
              category: 'InvalidCategory',
              date: new Date().toISOString(),
              description: 'Test expense',
            });

          expect(invalidCategoryResponse.status).toBe(400);
          expect(invalidCategoryResponse.body.success).toBe(false);
          expect(invalidCategoryResponse.body.error.code).toBe('VALIDATION_ERROR');
          expect(invalidCategoryResponse.body.error.message).toBeDefined();
          expect(invalidCategoryResponse.body.error.field).toBe('category');

          // Test 3: Invalid date format
          const invalidDateResponse = await request(app)
            .post('/expense/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
              amount: 100,
              category: 'Food',
              date: 'not-a-date',
              description: 'Test expense',
            });

          expect(invalidDateResponse.status).toBe(400);
          expect(invalidDateResponse.body.success).toBe(false);
          expect(invalidDateResponse.body.error.code).toBe('VALIDATION_ERROR');
          expect(invalidDateResponse.body.error.message).toBeDefined();
          expect(invalidDateResponse.body.error.field).toBe('date');

          // Test 4: Missing required field (amount)
          const missingFieldResponse = await request(app)
            .post('/expense/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
              category: 'Food',
              date: new Date().toISOString(),
              description: 'Test expense',
            });

          expect(missingFieldResponse.status).toBe(400);
          expect(missingFieldResponse.body.success).toBe(false);
          expect(missingFieldResponse.body.error.code).toBe('VALIDATION_ERROR');
          expect(missingFieldResponse.body.error.message).toBeDefined();
          expect(missingFieldResponse.body.error.field).toBe('amount');

          // Test 5: Invalid budget amount (negative)
          const invalidBudgetResponse = await request(app)
            .post('/budget/set')
            .set('Authorization', `Bearer ${token}`)
            .send({
              monthlyBudget: -500,
            });

          expect(invalidBudgetResponse.status).toBe(400);
          expect(invalidBudgetResponse.body.success).toBe(false);
          expect(invalidBudgetResponse.body.error.code).toBe('VALIDATION_ERROR');
          expect(invalidBudgetResponse.body.error.message).toBeDefined();
          expect(invalidBudgetResponse.body.error.field).toBe('monthlyBudget');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any invalid email format during registration, validation error should specify email field', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }).filter(s => !s.includes('@') && s.trim().length > 0),
        fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
        fc.string({ minLength: 8, maxLength: 50 }).filter(s => s.length >= 8 && /\S/.test(s)),
        async (invalidEmail, name, password) => {
          const response = await request(app)
            .post('/auth/register')
            .send({
              name,
              email: invalidEmail,
              password,
            });

          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('VALIDATION_ERROR');
          expect(response.body.error.message).toBeDefined();
          expect(response.body.error.field).toBe('email');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any password shorter than 8 characters, validation error should specify password field', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress().filter(email => /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)),
        fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
        fc.string({ minLength: 1, maxLength: 7 }),
        async (email, name, shortPassword) => {
          const response = await request(app)
            .post('/auth/register')
            .send({
              name,
              email,
              password: shortPassword,
            });

          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('VALIDATION_ERROR');
          expect(response.body.error.message).toBeDefined();
          expect(response.body.error.field).toBe('password');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any description exceeding 500 characters, validation error should specify description field', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.emailAddress().filter(email => /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)),
          password: fc.string({ minLength: 8, maxLength: 50 }).filter(s => s.length >= 8 && /\S/.test(s)),
        }),
        fc.string({ minLength: 501, maxLength: 600 }),
        async (userData, longDescription) => {
          const token = await createUserAndGetToken(userData);

          const response = await request(app)
            .post('/expense/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
              amount: 100,
              category: 'Food',
              date: new Date().toISOString(),
              description: longDescription,
            });

          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('VALIDATION_ERROR');
          expect(response.body.error.message).toBeDefined();
          expect(response.body.error.field).toBe('description');
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 35: HTTP status code correctness
describe('Property 35: HTTP status code correctness', () => {
  test('for any API error condition, the response should include appropriate HTTP status codes', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.emailAddress().filter(email => /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)),
          password: fc.string({ minLength: 8, maxLength: 50 }).filter(s => s.length >= 8 && /\S/.test(s)),
        }),
        async (userData) => {
          const token = await createUserAndGetToken(userData);

          // Test 1: Validation errors should return 400
          const validationErrorResponse = await request(app)
            .post('/expense/add')
            .set('Authorization', `Bearer ${token}`)
            .send({
              amount: -10, // Invalid amount
              category: 'Food',
              date: new Date().toISOString(),
            });

          expect(validationErrorResponse.status).toBe(400);
          expect(validationErrorResponse.body.error.code).toBe('VALIDATION_ERROR');

          // Test 2: Authentication errors should return 401
          const authErrorResponse = await request(app)
            .post('/expense/add')
            .set('Authorization', 'Bearer invalid-token')
            .send({
              amount: 100,
              category: 'Food',
              date: new Date().toISOString(),
            });

          expect(authErrorResponse.status).toBe(401);
          expect(authErrorResponse.body.error.code).toMatch(/INVALID_TOKEN|TOKEN_EXPIRED|NO_TOKEN/);

          // Test 3: Missing authentication should return 401
          const noAuthResponse = await request(app)
            .post('/expense/add')
            .send({
              amount: 100,
              category: 'Food',
              date: new Date().toISOString(),
            });

          expect(noAuthResponse.status).toBe(401);
          expect(noAuthResponse.body.error.code).toBe('NO_TOKEN');

          // Test 4: Not found errors should return 404
          const notFoundResponse = await request(app)
            .get('/nonexistent-route')
            .set('Authorization', `Bearer ${token}`);

          expect(notFoundResponse.status).toBe(404);
          expect(notFoundResponse.body.error.code).toBe('NOT_FOUND');

          // Test 5: Invalid ID format should return 400
          const invalidIdResponse = await request(app)
            .delete('/expense/delete/invalid-id-format')
            .set('Authorization', `Bearer ${token}`);

          expect(invalidIdResponse.status).toBe(400);
          expect(invalidIdResponse.body.error.code).toBe('INVALID_ID');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any authentication failure, status code should be 401', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.constant(''),
          fc.constant('Bearer '),
          fc.constant('Bearer invalid-jwt-token'),
          fc.string({ minLength: 1, maxLength: 100 })
        ),
        async (invalidAuth) => {
          const response = await request(app)
            .get('/expense/all')
            .set('Authorization', invalidAuth);

          expect(response.status).toBe(401);
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toMatch(/NO_TOKEN|INVALID_TOKEN|TOKEN_EXPIRED/);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any validation error, status code should be 400', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.constant(-100), // Negative amount
          fc.constant(0), // Zero amount
          fc.constant(-0.01) // Negative decimal
        ),
        async (invalidAmount) => {
          // Try to register with invalid data
          const response = await request(app)
            .post('/auth/register')
            .send({
              name: 'Test User',
              email: 'invalid-email', // Invalid email format
              password: 'password123',
            });

          expect(response.status).toBe(400);
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('VALIDATION_ERROR');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any not found route, status code should be 404', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }).filter(s => !s.includes(' ') && s.trim().length > 0),
        async (randomPath) => {
          // Ensure the path doesn't accidentally match a real route
          const safePath = `/nonexistent-${randomPath}`;
          
          const response = await request(app).get(safePath);

          expect(response.status).toBe(404);
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('NOT_FOUND');
          // The message should contain "not found" and reference the route
          expect(response.body.error.message.toLowerCase()).toContain('not found');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('for any duplicate user registration, status code should be 400', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.emailAddress().filter(email => /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)),
          password: fc.string({ minLength: 8, maxLength: 50 }).filter(s => s.length >= 8 && /\S/.test(s)),
        }),
        async (userData) => {
          // Clean up first
          await User.deleteOne({ email: userData.email });

          // Register user first time
          const firstResponse = await request(app)
            .post('/auth/register')
            .send(userData);

          expect(firstResponse.status).toBe(201);

          // Try to register again with same email
          const duplicateResponse = await request(app)
            .post('/auth/register')
            .send(userData);

          expect(duplicateResponse.status).toBe(400);
          expect(duplicateResponse.body.success).toBe(false);
          expect(duplicateResponse.body.error.code).toBe('USER_EXISTS');
        }
      ),
      { numRuns: 100 }
    );
  });
});
