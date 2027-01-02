import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const contestSubmissionSchema = new mongoose.Schema(
  {
    contest_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    submission_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Submission', required: true },
    points_awarded: { type: Number, default: 0 },
    is_accepted: { type: Boolean, default: false },
    submitted_at: { type: Date, default: Date.now },
  },
  schemaOptions
);

contestSubmissionSchema.index({ contest_id: 1, user_id: 1, problem_id: 1 });

export const ContestSubmission = mongoose.model('ContestSubmission', contestSubmissionSchema);
