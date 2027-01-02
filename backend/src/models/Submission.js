import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const submissionSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    contest_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Contest', default: null },
    language: { type: String, required: true, enum: ['python', 'cpp', 'java', 'c'] },
    source_code: { type: String, required: true },
    status: {
      type: String,
      required: true,
      enum: [
        'Accepted',
        'Wrong Answer',
        'Compilation Error',
        'Runtime Error',
        'Time Limit Exceeded',
        'Memory Limit Exceeded',
        'Internal Error',
        'Pending',
      ],
    },
    passed_count: { type: Number, default: 0 },
    total_count: { type: Number, default: 0 },
    runtime_ms: { type: Number, default: null },
    memory_kb: { type: Number, default: null },
    stdout: { type: String, default: '' },
    stderr: { type: String, default: '' },
    compile_output: { type: String, default: '' },
    error_message: { type: String, default: '' },
    failed_test_index: { type: Number, default: null },
  },
  schemaOptions
);

submissionSchema.index({ user_id: 1, created_at: -1 });
submissionSchema.index({ problem_id: 1, created_at: -1 });
submissionSchema.index({ contest_id: 1, created_at: -1 });
submissionSchema.index({ status: 1, created_at: -1 });

export const Submission = mongoose.model('Submission', submissionSchema);
