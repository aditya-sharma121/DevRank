import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const voteSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    target_type: { type: String, required: true, enum: ['discussion', 'comment'] },
    target_id: { type: mongoose.Schema.Types.ObjectId, required: true },
    value: { type: Number, required: true, enum: [-1, 1] },
  },
  schemaOptions
);

voteSchema.index({ user_id: 1, target_type: 1, target_id: 1 }, { unique: true });
voteSchema.index({ target_type: 1, target_id: 1 });

export const Vote = mongoose.model('Vote', voteSchema);
