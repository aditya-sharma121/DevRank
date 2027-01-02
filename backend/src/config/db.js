import mongoose from 'mongoose';
import { env, isMongoConfigured } from './env.js';

let isConnecting = false;

export async function connectDB() {
  if (!isMongoConfigured()) {
    console.log('  MongoDB not configured (set MONGODB_URI in backend/.env).');
    return false;
  }

  if (mongoose.connection.readyState === 1) return true;
  if (isConnecting) return false;

  isConnecting = true;
  try {
    await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log('  MongoDB connected successfully.');
    return true;
  } catch (err) {
    console.error('  MongoDB connection failed:', err.message);
    return false;
  } finally {
    isConnecting = false;
  }
}

export function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
