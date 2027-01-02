import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true, select: false },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 32,
      match: /^[a-zA-Z0-9_]+$/,
    },
    full_name: { type: String, default: '', maxlength: 100 },
    avatar_url: { type: String, default: '' },
    bio: { type: String, default: '', maxlength: 500 },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    total_points: { type: Number, default: 0, min: 0 },
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1, min: 1 },
    rating: { type: Number, default: 1200, min: 0 },
    current_streak: { type: Number, default: 0, min: 0 },
    longest_streak: { type: Number, default: 0, min: 0 },
    last_solved_date: { type: String, default: null },
    solved_count: { type: Number, default: 0, min: 0 },
    easy_solved: { type: Number, default: 0, min: 0 },
    medium_solved: { type: Number, default: 0, min: 0 },
    hard_solved: { type: Number, default: 0, min: 0 },
    preferred_language: { type: String, enum: ['python', 'cpp', 'java', 'c'], default: 'python' },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    country: { type: String, default: '', maxlength: 64 },
    github_url: { type: String, default: '' },
    linkedin_url: { type: String, default: '' },
    website_url: { type: String, default: '' },
    reset_password_token_hash: { type: String, default: null, select: false },
    reset_password_expires: { type: Date, default: null, select: false },
  },
  {
    ...schemaOptions,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        ret.id = ret._id ? ret._id.toString() : ret.id;
        delete ret._id;
        delete ret.__v;
        delete ret.password_hash;
        delete ret.reset_password_token_hash;
        delete ret.reset_password_expires;
        return ret;
      },
    },
  }
);

userSchema.index({ total_points: -1, solved_count: -1 });
userSchema.index({ rating: -1 });
userSchema.index({ role: 1 });

export const User = mongoose.model('User', userSchema);
