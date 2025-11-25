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

// Helper to generate CSV from expenses (mimics controller logic)
function generateCSV(expenses: any[]): string {
  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const escapeCSVField = (field: string | number): string => {
    const str = String(field);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvHeader = 'date,category,amount,description\n';
  const csvRows = expenses.map((expense) => {
    const date = formatDate(expense.date);
    const category = escapeCSVField(expense.category);
    const amount = escapeCSVField(expense.amount);
    const description = escapeCSVField(expense.description || '');
    return `${date},${category},${amount},${description}`;
  }).join('\n');

  return csvHeader + csvRows;
}

// Feature: expense-tracker-ai, Property 20: CSV completeness
describe('Property 20: CSV completeness', () => {
  test('for any user expense set, the generated CSV export should contain exactly the same number of data rows as expenses, plus one header row', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate array of expenses
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
            description: fc.string({ maxLength: 500 }),
          }),
          { minLength: 0, maxLength: 20 }
        ),
        async (expensesData) => {
          // Create user
          const user = await createTestUser();

          // Create all expenses
          const expenses = await Promise.all(
            expensesData.map((expense) =>
              Expense.create({
                ...expense,
                userId: user._id,
              })
            )
          );

          // Retrieve expenses (sorted by date as in controller)
          const retrievedExpenses = await Expense.find({ userId: user._id }).sort({ date: 1 });

          // Generate CSV
          const csv = generateCSV(retrievedExpenses);

          // Split CSV into lines
          const lines = csv.split('\n').filter(line => line.trim().length > 0);

          // Expected: 1 header row + number of expenses
          const expectedLines = 1 + expensesData.length;

          // Verify line count
          expect(lines.length).toBe(expectedLines);

          // Verify first line is header
          expect(lines[0]).toBe('date,category,amount,description');

          // Verify we have correct number of data rows
          const dataRows = lines.slice(1);
          expect(dataRows.length).toBe(expensesData.length);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 21: CSV column presence
describe('Property 21: CSV column presence', () => {
  test('for any generated CSV export, the file should contain columns for date, category, amount, and description in the header row', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate array of expenses (can be empty or non-empty)
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
            description: fc.string({ maxLength: 500 }),
          }),
          { minLength: 0, maxLength: 20 }
        ),
        async (expensesData) => {
          // Create user
          const user = await createTestUser();

          // Create all expenses
          await Promise.all(
            expensesData.map((expense) =>
              Expense.create({
                ...expense,
                userId: user._id,
              })
            )
          );

          // Retrieve expenses
          const retrievedExpenses = await Expense.find({ userId: user._id }).sort({ date: 1 });

          // Generate CSV
          const csv = generateCSV(retrievedExpenses);

          // Split CSV into lines
          const lines = csv.split('\n').filter(line => line.trim().length > 0);

          // Verify header row exists
          expect(lines.length).toBeGreaterThanOrEqual(1);

          // Get header row
          const headerRow = lines[0];

          // Verify all required columns are present
          expect(headerRow).toContain('date');
          expect(headerRow).toContain('category');
          expect(headerRow).toContain('amount');
          expect(headerRow).toContain('description');

          // Verify exact header format
          expect(headerRow).toBe('date,category,amount,description');
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 22: Date format consistency
describe('Property 22: Date format consistency', () => {
  test('for any set of expenses with different dates, all dates in the CSV export should follow the same format pattern', async () => {
    await fc.assert(
      fc.asyncProperty(
        // Generate array of expenses with different dates
        fc.array(
          fc.record({
            amount: fc.float({ min: Math.fround(0.02), max: Math.fround(10000), noNaN: true }),
            category: fc.constantFrom(...Object.values(ExpenseCategory)),
            date: fc.date({ min: new Date('2020-01-01'), max: new Date('2025-12-31') }),
            description: fc.string({ maxLength: 500 }),
          }),
          { minLength: 1, maxLength: 20 }
        ),
        async (expensesData) => {
          // Create user
          const user = await createTestUser();

          // Create all expenses
          await Promise.all(
            expensesData.map((expense) =>
              Expense.create({
                ...expense,
                userId: user._id,
              })
            )
          );

          // Retrieve expenses
          const retrievedExpenses = await Expense.find({ userId: user._id }).sort({ date: 1 });

          // Generate CSV
          const csv = generateCSV(retrievedExpenses);

          // Split CSV into lines
          const lines = csv.split('\n').filter(line => line.trim().length > 0);

          // Get data rows (skip header)
          const dataRows = lines.slice(1);

          // Date format regex: YYYY-MM-DD
          const dateFormatRegex = /^\d{4}-\d{2}-\d{2}/;

          // Verify all data rows have dates in consistent format
          dataRows.forEach((row) => {
            // Extract the date field (first field in CSV)
            const dateField = row.split(',')[0];
            
            // Verify date matches the expected format
            expect(dateField).toMatch(dateFormatRegex);

            // Verify date is exactly 10 characters (YYYY-MM-DD)
            expect(dateField.length).toBe(10);

            // Verify date components are valid
            const [year, month, day] = dateField.split('-');
            expect(year.length).toBe(4);
            expect(month.length).toBe(2);
            expect(day.length).toBe(2);

            // Verify numeric values
            expect(parseInt(year)).toBeGreaterThanOrEqual(2020);
            expect(parseInt(year)).toBeLessThanOrEqual(2025);
            expect(parseInt(month)).toBeGreaterThanOrEqual(1);
            expect(parseInt(month)).toBeLessThanOrEqual(12);
            expect(parseInt(day)).toBeGreaterThanOrEqual(1);
            expect(parseInt(day)).toBeLessThanOrEqual(31);
          });

          // Verify all dates follow the same pattern (no variation)
          const allDatesMatchPattern = dataRows.every((row) => {
            const dateField = row.split(',')[0];
            return dateFormatRegex.test(dateField) && dateField.length === 10;
          });

          expect(allDatesMatchPattern).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });
});

// Feature: expense-tracker-ai, Property 23: Export data isolation
describe('Property 23: Export data isolation', () => {
  test('for any user requesting export, the CSV should contain only expenses belonging to that user and no expenses from other users', async () => {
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
          { minLength: 1, maxLength: 10 }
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
          { minLength: 1, maxLength: 10 }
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
          const user1CreatedExpenses = await Promise.all(
            user1Expenses.map((expense) =>
              Expense.create({
                ...expense,
                userId: user1._id,
              })
            )
          );

          // Create expenses for user 2
          const user2CreatedExpenses = await Promise.all(
            user2Expenses.map((expense) =>
              Expense.create({
                ...expense,
                userId: user2._id,
              })
            )
          );

          // Export CSV for user 1
          const user1ExpensesFromDB = await Expense.find({ userId: user1._id }).sort({ date: 1 });
          const user1CSV = generateCSV(user1ExpensesFromDB);

          // Export CSV for user 2
          const user2ExpensesFromDB = await Expense.find({ userId: user2._id }).sort({ date: 1 });
          const user2CSV = generateCSV(user2ExpensesFromDB);

          // Parse user 1 CSV
          const user1Lines = user1CSV.split('\n').filter(line => line.trim().length > 0);
          const user1DataRows = user1Lines.slice(1); // Skip header

          // Parse user 2 CSV
          const user2Lines = user2CSV.split('\n').filter(line => line.trim().length > 0);
          const user2DataRows = user2Lines.slice(1); // Skip header

          // Verify user 1 CSV has correct number of rows
          expect(user1DataRows.length).toBe(user1Expenses.length);

          // Verify user 2 CSV has correct number of rows
          expect(user2DataRows.length).toBe(user2Expenses.length);

          // Verify no overlap between CSVs (data isolation)
          // Each CSV should contain unique data
          user1DataRows.forEach((row) => {
            expect(user2DataRows).not.toContain(row);
          });

          user2DataRows.forEach((row) => {
            expect(user1DataRows).not.toContain(row);
          });

          // Verify user 1 CSV contains only user 1's expense amounts
          const user1Amounts = user1Expenses.map(e => e.amount);
          user1DataRows.forEach((row) => {
            const fields = row.split(',');
            const amount = parseFloat(fields[2].replace(/"/g, ''));
            // The amount should be one of user 1's amounts
            const isUser1Amount = user1Amounts.some(a => Math.abs(a - amount) < 0.01);
            expect(isUser1Amount).toBe(true);
          });

          // Verify user 2 CSV contains only user 2's expense amounts
          const user2Amounts = user2Expenses.map(e => e.amount);
          user2DataRows.forEach((row) => {
            const fields = row.split(',');
            const amount = parseFloat(fields[2].replace(/"/g, ''));
            // The amount should be one of user 2's amounts
            const isUser2Amount = user2Amounts.some(a => Math.abs(a - amount) < 0.01);
            expect(isUser2Amount).toBe(true);
          });
        }
      ),
      { numRuns: 100 }
    );
  });
});
