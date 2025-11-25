import { describe, test, expect, beforeAll, afterAll, afterEach } from '@jest/globals';
import fc from 'fast-check';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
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
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

// Feature: expense-tracker-ai, Property 1: Password hashing on registration
describe('Property 1: Password hashing on registration', () => {
  test('for any valid email and password, stored password should be hashed', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.emailAddress().filter(email => /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/.test(email)),
        fc.string({ minLength: 8, maxLength: 50 }).filter(s => s.length >= 8 && /\S/.test(s)),
        fc.string({ minLength: 2, maxLength: 50 }).filter(s => s.trim().length >= 2),
        async (email, password, name) => {
          // Clean up any existing user with this email (for property test iterations)
          await User.deleteOne({ email });
          
          // Create user with plaintext password
          const user = new User({
            name,
            email,
            password,
          });

          await user.save();

          // Retrieve user from database
          const savedUser = await User.findOne({ email });

          // Password should be hashed (not equal to plaintext)
          expect(savedUser).not.toBeNull();
          expect(savedUser!.password).not.toBe(password);
          expect(savedUser!.password.length).toBeGreaterThan(password.length);
          
          // Should start with bcrypt hash prefix
          expect(savedUser!.password).toMatch(/^\$2[aby]\$/);
        }
      ),
      { numRuns: 100 }
    );
  });
});
