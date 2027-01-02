import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const contestParticipantSchema = new mongoose.Schema(
  {
    contest_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    score: { type: Number, default: 0 },
    penalty_seconds: { type: Number, default: 0 },
    solved_count: { type: Number, default: 0 },
    registered_at: { type: Date, default: Date.now },
  },
  schemaOptions
);

contestParticipantSchema.index({ contest_id: 1, user_id: 1 }, { unique: true });
contestParticipantSchema.index({ contest_id: 1, score: -1, penalty_seconds: 1 });

export const ContestParticipant = mongoose.model('ContestParticipant', contestParticipantSchema);
