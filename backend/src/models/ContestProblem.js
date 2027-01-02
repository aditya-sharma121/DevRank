import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const contestProblemSchema = new mongoose.Schema(
  {
    contest_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', required: true },
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    order_index: { type: Number, default: 0 },
    points: { type: Number, default: 100, min: 1 },
  },
  schemaOptions
);

contestProblemSchema.index({ contest_id: 1, problem_id: 1 }, { unique: true });
contestProblemSchema.index({ contest_id: 1, order_index: 1 });

export const ContestProblem = mongoose.model('ContestProblem', contestProblemSchema);
