import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const testCaseSchema = new mongoose.Schema(
  {
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', required: true },
    input: { type: String, default: '' },
    expected_output: { type: String, default: '' },
    is_hidden: { type: Boolean, default: false },
    explanation: { type: String, default: '' },
    order_index: { type: Number, default: 0, min: 0 },
  },
  schemaOptions
);

testCaseSchema.index({ problem_id: 1, order_index: 1 });
testCaseSchema.index({ problem_id: 1, is_hidden: 1 });

export const TestCase = mongoose.model('TestCase', testCaseSchema);
