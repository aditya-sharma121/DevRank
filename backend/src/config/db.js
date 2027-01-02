import mongoose from 'mongoose';
import { env, isMongoConfigured } from './env.js';

let isConnecting = false;

export async function connectDB() {
  if (!env.mongodbUri) {
    console.error('  MongoDB error: MONGODB_URI is missing. Add your MongoDB Atlas URI to backend/.env.');
    return false;
  }

  if (!isMongoConfigured()) {
    console.error(
      '  MongoDB error: MONGODB_URI is invalid or still contains placeholder values (<username>/<password>). Expected a mongodb:// or mongodb+srv:// URI.'
    );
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
