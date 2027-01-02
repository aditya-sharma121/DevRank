import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const dailyChallengeSchema = new mongoose.Schema(
  {
    challenge_date: { type: String, required: true, unique: true }, // YYYY-MM-DD (UTC)
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    bonus_points: { type: Number, default: 25, min: 0 },
  },
  schemaOptions
);

export const DailyChallenge = mongoose.model('DailyChallenge', dailyChallengeSchema);
