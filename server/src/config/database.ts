import mongoose from 'mongoose';
import { handleDatabaseError } from '../middleware/errorMiddleware.js';

const connectDB = async (): Promise<void> => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker';
    
    await mongoose.connect(mongoURI, {
      retryWrites: true,
      w: 'majority',
    });

    console.log('MongoDB connected successfully');

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      handleDatabaseError(err);
    });

    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB disconnected. Attempting to reconnect...');
      setTimeout(connectDB, 5000); // Retry after 5 seconds
    });

  } catch (error) {
    handleDatabaseError(error);
    // Retry connection after 5 seconds
    setTimeout(connectDB, 5000);
  }
};

export default connectDB;
