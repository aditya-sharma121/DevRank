import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const userBadgeSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    badge_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Badge', required: true },
    earned_at: { type: Date, default: Date.now },
  },
  schemaOptions
);

userBadgeSchema.index({ user_id: 1, badge_id: 1 }, { unique: true });

export const UserBadge = mongoose.model('UserBadge', userBadgeSchema);
