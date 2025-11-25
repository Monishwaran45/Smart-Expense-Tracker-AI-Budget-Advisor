import { describe, test, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import fc from 'fast-check';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { randomUUID } from 'crypto';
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

// Feature: expense-tracker-ai, Property 6: Expense creation and association
describe('Property 6: Expense creation and association', () => {
  test('for any valid expense data, creating an expense should result in a stored expense associated with the correct user', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate user data
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.constant(null).map(() => `test${randomUUID()}@example.com`),
          password: fc.string({ minLength: 8, maxLength: 50 }),
        }),
        // Generate expense data
        fc.record({
          amount: fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
          category: fc.constantFrom(...Object.values(ExpenseCategory)),
          date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
          description: fc.string({ maxLength: 500 }),
        }),
        async (userData, expenseData) => {
          // Create user
          const user = await User.create(userData);

          // Create expense
          const expense = await Expense.create({
            ...expenseData,
            userId: user._id,
          });

          // Retrieve the created expense
          const retrievedExpense = await Expense.findById(expense._id);

          // Verify expense was created and associated with correct user
          expect(retrievedExpense).not.toBeNull();
          expect(retrievedExpense!.userId.toString()).toBe(user._id.toString());
          expect(retrievedExpense!.amount).toBeCloseTo(expenseData.amount, 2);
          expect(retrievedExpense!.category).toBe(expenseData.category);
          expect(retrievedExpense!.description).toBe(expenseData.description);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 9: Data isolation
describe('Property 9: Data isolation', () => {
  test('for any two users with expenses, each user should only see their own expenses', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate data for user 1
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.constant(null).map(() => `user1${randomUUID()}@example.com`),
          password: fc.string({ minLength: 8, maxLength: 50 }),
        }),
        // Generate expenses for user 1
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
            description: fc.string({ maxLength: 100 }),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        // Generate data for user 2
        fc.record({
          name: fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
          email: fc.constant(null).map(() => `user2${randomUUID()}@example.com`),
          password: fc.string({ minLength: 8, maxLength: 50 }),
        }),
        // Generate expenses for user 2
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
            description: fc.string({ maxLength: 100 }),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        async (user1Data, user1Expenses, user2Data, user2Expenses) => {
          // Ensure different emails
          if (user1Data.email === user2Data.email) {
            user2Data.email = 'different_' + user2Data.email;
          }

          // Create two users
          const user1 = await User.create(user1Data);
          const user2 = await User.create(user2Data);

          // Create expenses for user 1
          const user1ExpensePromises = user1Expenses.map((expense) =>
            Expense.create({
              ...expense,
              userId: user1._id,
            })
          );
          await Promise.all(user1ExpensePromises);

          // Create expenses for user 2
          const user2ExpensePromises = user2Expenses.map((expense) =>
            Expense.create({
              ...expense,
              userId: user2._id,
            })
          );
          await Promise.all(user2ExpensePromises);

          // Retrieve expenses for user 1
          const user1RetrievedExpenses = await Expense.find({ userId: user1._id });

          // Retrieve expenses for user 2
          const user2RetrievedExpenses = await Expense.find({ userId: user2._id });

          // User 1 should only see their expenses
          expect(user1RetrievedExpenses.length).toBe(user1Expenses.length);
          user1RetrievedExpenses.forEach((expense) => {
            expect(expense.userId.toString()).toBe(user1._id.toString());
          });

          // User 2 should only see their expenses
          expect(user2RetrievedExpenses.length).toBe(user2Expenses.length);
          user2RetrievedExpenses.forEach((expense) => {
            expect(expense.userId.toString()).toBe(user2._id.toString());
          });

          // No overlap between user expenses
          const user1ExpenseIds = user1RetrievedExpenses.map((e) => e._id.toString());
          const user2ExpenseIds = user2RetrievedExpenses.map((e) => e._id.toString());
          const intersection = user1ExpenseIds.filter((id) => user2ExpenseIds.includes(id));
          expect(intersection.length).toBe(0);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 7: Update preserves identity
describe('Property 7: Update preserves identity', () => {
  test('for any existing expense, updating its fields should preserve the expense ID', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate initial expense data
        fc.record({
          amount: fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
          category: fc.constantFrom(...Object.values(ExpenseCategory)),
          date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
          description: fc.string({ maxLength: 500 }),
        }),
        // Generate updated expense data
        fc.record({
          amount: fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
          category: fc.constantFrom(...Object.values(ExpenseCategory)),
          date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
          description: fc.string({ maxLength: 500 }),
        }),
        async (initialData, updateData) => {
          // Create user
          const user = await createTestUser();

          // Create initial expense
          const expense = await Expense.create({
            ...initialData,
            userId: user._id,
          });

          const originalId = expense._id.toString();

          // Update expense
          expense.amount = updateData.amount;
          expense.category = updateData.category;
          expense.date = updateData.date;
          expense.description = updateData.description;
          await expense.save();

          // Retrieve updated expense
          const updatedExpense = await Expense.findById(originalId);

          // Verify ID is preserved
          expect(updatedExpense).not.toBeNull();
          expect(updatedExpense!._id.toString()).toBe(originalId);

          // Verify fields were updated
          expect(updatedExpense!.amount).toBeCloseTo(updateData.amount, 2);
          expect(updatedExpense!.category).toBe(updateData.category);
          expect(updatedExpense!.description).toBe(updateData.description);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 8: Deletion removes expense
describe('Property 8: Deletion removes expense', () => {
  test('for any existing expense, deleting it should result in the expense no longer being retrievable', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          amount: fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
          category: fc.constantFrom(...Object.values(ExpenseCategory)),
          date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
          description: fc.string({ maxLength: 500 }),
        }),
        async (expenseData) => {
          // Create user
          const user = await createTestUser();

          // Create expense
          const expense = await Expense.create({
            ...expenseData,
            userId: user._id,
          });

          const expenseId = expense._id;

          // Verify expense exists
          const beforeDelete = await Expense.findById(expenseId);
          expect(beforeDelete).not.toBeNull();

          // Delete expense
          await Expense.findByIdAndDelete(expenseId);

          // Verify expense no longer exists
          const afterDelete = await Expense.findById(expenseId);
          expect(afterDelete).toBeNull();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 10: Positive amount validation
describe('Property 10: Positive amount validation', () => {
  test('for any non-positive number, submitting it as an expense amount should be rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.oneof(
          fc.constant(0),
          fc.float({ max: Math.fround(-0.01), noNaN: true }),
          fc.constant(-1),
          fc.constant(-100)
        ),
        fc.constantFrom(...Object.values(ExpenseCategory)),
        async (invalidAmount, category) => {
          // Create user
          const user = await createTestUser();

          // Try to create expense with non-positive amount
          let error: any = null;
          try {
            await Expense.create({
              userId: user._id,
              amount: invalidAmount,
              category,
              date: new Date(),
              description: 'Test',
            });
          } catch (e) {
            error = e;
          }

          // Should throw validation error
          expect(error).not.toBeNull();
          expect(error.name).toBe('ValidationError');
          expect(error.errors.amount).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 11: Category validation
describe('Property 11: Category validation', () => {
  test('for any string not in the predefined category list, creating an expense should be rejected', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }).filter(
          (s) => !Object.values(ExpenseCategory).includes(s as ExpenseCategory)
        ),
        async (invalidCategory) => {
          // Create user
          const user = await createTestUser();

          // Try to create expense with invalid category
          let error: any = null;
          try {
            await Expense.create({
              userId: user._id,
              amount: 100,
              category: invalidCategory,
              date: new Date(),
              description: 'Test',
            });
          } catch (e) {
            error = e;
          }

          // Should throw validation error
          expect(error).not.toBeNull();
          expect(error.name).toBe('ValidationError');
          expect(error.errors.category).toBeDefined();
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 12: Category data presence
describe('Property 12: Category data presence', () => {
  test('for any created expense with a category, retrieving that expense should include the category information', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.record({
          amount: fc.float({ min: Math.fround(0.02), max: Math.fround(100000), noNaN: true }),
          category: fc.constantFrom(...Object.values(ExpenseCategory)),
          date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
          description: fc.string({ maxLength: 500 }),
        }),
        async (expenseData) => {
          // Create user
          const user = await createTestUser();

          // Create expense
          const expense = await Expense.create({
            ...expenseData,
            userId: user._id,
          });

          // Retrieve expense
          const retrievedExpense = await Expense.findById(expense._id);

          // Verify category is present and correct
          expect(retrievedExpense).not.toBeNull();
          expect(retrievedExpense!.category).toBeDefined();
          expect(retrievedExpense!.category).toBe(expenseData.category);
          expect(Object.values(ExpenseCategory)).toContain(retrievedExpense!.category);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 13: Category aggregation correctness
describe('Property 13: Category aggregation correctness', () => {
  test('for any set of expenses within a time period, the sum of category totals should equal the sum of all individual expense amounts', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate array of expenses
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            date: fc.date({ min: new Date('2023-01-01'), max: new Date('2023-12-31') }),
            description: fc.string({ maxLength: 100 }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        async (expenses) => {
          // Create user
          const user = await createTestUser();

          // Create all expenses
          const createdExpenses = await Promise.all(
            expenses.map((expense) =>
              Expense.create({
                ...expense,
                userId: user._id,
              })
            )
          );

          // Calculate expected total (sum of all individual amounts)
          const expectedTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);

          // Get category aggregation from database
          const categoryTotals = await Expense.aggregate([
            { $match: { userId: user._id } },
            {
              $group: {
                _id: '$category',
                total: { $sum: '$amount' },
              },
            },
          ]);

          // Calculate actual total (sum of category totals)
          const actualTotal = categoryTotals.reduce((sum, cat) => sum + cat.total, 0);

          // The sum of category totals should equal the sum of all individual expenses
          expect(actualTotal).toBeCloseTo(expectedTotal, 2);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 14: Category naming consistency
describe('Property 14: Category naming consistency', () => {
  test('for any expense category, the category name should remain identical across create, read, update, and aggregation operations', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.constantFrom(...Object.values(ExpenseCategory)),
        fc.record({
          amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
          date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
          description: fc.string({ maxLength: 100 }),
        }),
        async (category, expenseData) => {
          // Create user
          const user = await createTestUser();

          // Create expense with specific category
          const expense = await Expense.create({
            ...expenseData,
            category,
            userId: user._id,
          });

          // Read: Retrieve the expense
          const retrievedExpense = await Expense.findById(expense._id);
          expect(retrievedExpense!.category).toBe(category);

          // Update: Change other fields but keep category
          expense.amount = expenseData.amount + 10;
          await expense.save();
          const afterUpdate = await Expense.findById(expense._id);
          expect(afterUpdate!.category).toBe(category);

          // Aggregation: Check category name in aggregation
          const aggregation = await Expense.aggregate([
            { $match: { _id: expense._id } },
            {
              $group: {
                _id: '$category',
                total: { $sum: '$amount' },
              },
            },
          ]);

          expect(aggregation.length).toBe(1);
          expect(aggregation[0]._id).toBe(category);

          // All operations should return the exact same category string
          expect(retrievedExpense!.category).toBe(afterUpdate!.category);
          expect(retrievedExpense!.category).toBe(aggregation[0]._id);
        }
      ),
      { numRuns: 100 }
    );
  });
});
