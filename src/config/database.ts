import mongoose from 'mongoose';
import { env } from './env';

/**
 * @description Connects to MongoDB database
 * @returns {Promise<void>}
 */
export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log('[Database] Connected to MongoDB successfully.');
  } catch (error) {
    console.error('[Database] MongoDB connection error:', error);
    process.exit(1);
  }
};
