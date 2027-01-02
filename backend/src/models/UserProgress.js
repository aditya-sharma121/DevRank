import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const userProgressSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    status: { type: String, required: true, enum: ['Attempted', 'Solved'] },
    attempts_count: { type: Number, default: 1, min: 1 },
    first_solved_at: { type: Date, default: null },
    last_attempted_at: { type: Date, default: Date.now },
    best_runtime_ms: { type: Number, default: null },
    best_language: { type: String, default: null },
  },
  schemaOptions
);

userProgressSchema.index({ user_id: 1, problem_id: 1 }, { unique: true });
userProgressSchema.index({ user_id: 1, status: 1 });

export const UserProgress = mongoose.model('UserProgress', userProgressSchema);
