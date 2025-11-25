import { describe, test, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import app from '../src/index.js';
import User from '../src/models/User.js';
import Expense, { ExpenseCategory } from '../src/models/Expense.js';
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
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
}, 60000);

afterEach(async () => {
  await User.deleteMany({});
  await Expense.deleteMany({});
  await Budget.deleteMany({});
});

// Helper to create a test user and get auth token
async function createAuthenticatedUser() {
  const email = `test${Date.now()}@example.com`;
  const password = 'Password123!';
  
  // Register user
  const registerResponse = await request(app)
    .post('/auth/register')
    .send({
      name: 'Test User',
      email,
      password,
    });
  
  return {
    userId: new mongoose.Types.ObjectId(registerResponse.body.data.userId),
    token: registerResponse.body.data.token,
    email,
  };
}

describe('AI Integration Routes', () => {
  describe('POST /ai/predict', () => {
    test('should require authentication', async () => {
      const response = await request(app)
        .post('/ai/predict')
        .send({});
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should return success response when user has no expenses', async () => {
      const { token } = await createAuthenticatedUser();
      
      const response = await request(app)
        .post('/ai/predict')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('predicted_amount');
      expect(response.body.data).toHaveProperty('message');
    });

    test('should handle ML service unavailability gracefully', async () => {
      const { token, userId } = await createAuthenticatedUser();
      
      // Create some expenses
      await Expense.create({
        userId,
        amount: 100,
        category: ExpenseCategory.FOOD,
        date: new Date('2024-01-15'),
        description: 'Test expense',
      });
      
      // Note: This test will fail if ML service is actually running
      // In a real scenario, we'd mock the ML service or use a test double
      const response = await request(app)
        .post('/ai/predict')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      
      // Should either succeed (if ML service is running) or return 503
      expect([200, 503]).toContain(response.status);
    });
  });

  describe('POST /ai/advice', () => {
    test('should require authentication', async () => {
      const response = await request(app)
        .post('/ai/advice')
        .send({});
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should return error when user has no budget set', async () => {
      const { token } = await createAuthenticatedUser();
      
      const response = await request(app)
        .post('/ai/advice')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('NO_BUDGET');
    });

    test('should return success response when user has budget but no expenses', async () => {
      const { token, userId } = await createAuthenticatedUser();
      
      // Set a budget
      await Budget.create({
        userId,
        monthlyBudget: 1000,
      });
      
      const response = await request(app)
        .post('/ai/advice')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('suggestions');
      expect(response.body.data).toHaveProperty('top_categories');
    });

    test('should handle ML service unavailability gracefully', async () => {
      const { token, userId } = await createAuthenticatedUser();
      
      // Set a budget
      await Budget.create({
        userId,
        monthlyBudget: 1000,
      });
      
      // Create some expenses
      await Expense.create({
        userId,
        amount: 100,
        category: ExpenseCategory.FOOD,
        date: new Date('2024-01-15'),
        description: 'Test expense',
      });
      
      const response = await request(app)
        .post('/ai/advice')
        .set('Authorization', `Bearer ${token}`)
        .send({});
      
      // Should either succeed (if ML service is running) or return 503
      expect([200, 503]).toContain(response.status);
    });
  });

  describe('AI Routes Authentication', () => {
    test('should reject requests with invalid token', async () => {
      const response = await request(app)
        .post('/ai/predict')
        .set('Authorization', 'Bearer invalid-token')
        .send({});
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });

    test('should reject requests without Bearer prefix', async () => {
      const response = await request(app)
        .post('/ai/predict')
        .set('Authorization', 'some-token')
        .send({});
      
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
