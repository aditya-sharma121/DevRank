import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const userFavouriteSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
  },
  schemaOptions
);

userFavouriteSchema.index({ user_id: 1, problem_id: 1 }, { unique: true });

export const UserFavourite = mongoose.model('UserFavourite', userFavouriteSchema);
