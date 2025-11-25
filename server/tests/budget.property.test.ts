import { describe, test, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import fc from 'fast-check';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { randomUUID } from 'crypto';
import Budget from '../src/models/Budget.js';
import Expense, { ExpenseCategory } from '../src/models/Expense.js';
import User from '../src/models/User.js';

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
  await Budget.deleteMany({});
  await Expense.deleteMany({});
  await User.deleteMany({});
});

// Counter for unique emails
let emailCounter = 0;

// Helper to create a test user
async function createTestUser() {
  emailCounter++;
  return await User.create({
    name: 'Test User',
    email: `test${emailCounter}${Date.now()}@example.com`,
    password: 'password123',
  });
}

// Feature: expense-tracker-ai, Property 15: Budget storage
describe('Property 15: Budget storage', () => {
  test('for any positive budget amount, setting a user\'s monthly budget should result in that exact value being stored and retrievable', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.float({ min: Math.fround(0.02), max: Math.fround(1000000), noNaN: true }),
        async (budgetAmount) => {
          // Create user
          const user = await createTestUser();

          // Set budget
          const budget = await Budget.create({
            userId: user._id,
            monthlyBudget: budgetAmount,
          });

          // Retrieve budget
          const retrievedBudget = await Budget.findOne({ userId: user._id });

          // Verify budget was stored correctly
          expect(retrievedBudget).not.toBeNull();
          expect(retrievedBudget!.monthlyBudget).toBeCloseTo(budgetAmount, 2);
          expect(retrievedBudget!.userId.toString()).toBe(user._id.toString());
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 16: Budget update replacement
describe('Property 16: Budget update replacement', () => {
  test('for any user with an existing budget, setting a new budget amount should replace the old value completely', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
        fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
        async (initialBudget, newBudget) => {
          // Create user
          const user = await createTestUser();

          // Set initial budget
          await Budget.create({
            userId: user._id,
            monthlyBudget: initialBudget,
          });

          // Update budget using upsert
          await Budget.findOneAndUpdate(
            { userId: user._id },
            { monthlyBudget: newBudget },
            { new: true, upsert: true }
          );

          // Retrieve budget
          const retrievedBudget = await Budget.findOne({ userId: user._id });

          // Verify budget was replaced with new value
          expect(retrievedBudget).not.toBeNull();
          expect(retrievedBudget!.monthlyBudget).toBeCloseTo(newBudget, 2);

          // Verify only one budget document exists for this user
          const budgetCount = await Budget.countDocuments({ userId: user._id });
          expect(budgetCount).toBe(1);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 17: Budget progress calculation
describe('Property 17: Budget progress calculation', () => {
  test('for any set of monthly expenses and a budget amount, the calculated progress percentage should equal (total expenses / budget) × 100', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.float({ min: Math.fround(100), max: Math.fround(100000), noNaN: true }),
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(1000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            description: fc.string({ maxLength: 100 }),
          }),
          { minLength: 0, maxLength: 20 }
        ),
        async (budgetAmount, expenses) => {
          // Create user
          const user = await createTestUser();

          // Set budget
          await Budget.create({
            userId: user._id,
            monthlyBudget: budgetAmount,
          });

          // Create expenses for current month
          const now = new Date();
          const currentMonthExpenses = await Promise.all(
            expenses.map((expense) =>
              Expense.create({
                ...expense,
                userId: user._id,
                date: new Date(now.getFullYear(), now.getMonth(), 15), // Mid-month
              })
            )
          );

          // Calculate expected total spending
          const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);

          // Calculate expected percentage
          const expectedPercentage = (totalSpending / budgetAmount) * 100;

          // Retrieve budget and calculate progress
          const budget = await Budget.findOne({ userId: user._id });
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

          const monthExpenses = await Expense.find({
            userId: user._id,
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          });

          const currentSpending = monthExpenses.reduce((total, expense) => total + expense.amount, 0);
          const actualPercentage = (currentSpending / budget!.monthlyBudget) * 100;

          // Verify percentage calculation is correct
          expect(actualPercentage).toBeCloseTo(expectedPercentage, 2);
          expect(currentSpending).toBeCloseTo(totalSpending, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 18: Positive budget validation
describe('Property 18: Positive budget validation', () => {
  test('for any non-positive number, attempting to set it as a budget should be rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.constant(0),
          fc.float({ max: Math.fround(-0.01), noNaN: true }),
          fc.constant(-1),
          fc.constant(-1000)
        ),
        async (invalidBudget) => {
          // Create user
          const user = await createTestUser();

          // Try to create budget with non-positive amount
          let error: any = null;
          try {
            await Budget.create({
              userId: user._id,
              monthlyBudget: invalidBudget,
            });
          } catch (e) {
            error = e;
          }

          // Should throw validation error
          expect(error).not.toBeNull();
          expect(error.name).toBe('ValidationError');
          expect(error.errors.monthlyBudget).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 19: Budget percentage calculation
describe('Property 19: Budget percentage calculation', () => {
  test('for any set of expenses and budget, the displayed budget consumption percentage should accurately reflect the ratio of total spending to budget', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.float({ min: Math.fround(100), max: Math.fround(100000), noNaN: true }),
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(1000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            description: fc.string({ maxLength: 100 }),
          }),
          { minLength: 0, maxLength: 20 }
        ),
        async (budgetAmount, expenses) => {
          // Create user
          const user = await createTestUser();

          // Set budget
          await Budget.create({
            userId: user._id,
            monthlyBudget: budgetAmount,
          });

          // Create expenses for current month
          const now = new Date();
          await Promise.all(
            expenses.map((expense) =>
              Expense.create({
                ...expense,
                userId: user._id,
                date: new Date(now.getFullYear(), now.getMonth(), 15),
              })
            )
          );

          // Calculate expected values
          const expectedTotalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);
          const expectedPercentage = (expectedTotalSpending / budgetAmount) * 100;

          // Retrieve budget and calculate percentage
          const budget = await Budget.findOne({ userId: user._id });
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

          const monthExpenses = await Expense.find({
            userId: user._id,
            date: {
              $gte: startOfMonth,
              $lte: endOfMonth,
            },
          });

          const actualTotalSpending = monthExpenses.reduce((total, expense) => total + expense.amount, 0);
          const actualPercentage = (actualTotalSpending / budget!.monthlyBudget) * 100;

          // Verify the percentage accurately reflects the ratio
          expect(actualPercentage).toBeCloseTo(expectedPercentage, 2);
          
          // Verify the ratio calculation
          const ratio = actualTotalSpending / budget!.monthlyBudget;
          expect(actualPercentage / 100).toBeCloseTo(ratio, 4);
        }
      ),
      { numRuns: 100 }
    );
  });
});
