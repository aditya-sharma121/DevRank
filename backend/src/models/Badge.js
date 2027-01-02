import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const badgeSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    icon: { type: String, default: 'award' },
    category: { type: String, default: 'milestone' },
    criteria_type: { type: String, required: true },
    criteria_value: { type: Number, default: 1 },
    points_reward: { type: Number, default: 0 },
    rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
  },
  schemaOptions
);

export const Badge = mongoose.model('Badge', badgeSchema);
