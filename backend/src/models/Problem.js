import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, default: '' },
    output: { type: String, default: '' },
    explanation: { type: String, default: '' },
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 2, maxlength: 120 },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    description: { type: String, required: true },
    difficulty: { type: String, required: true, enum: ['Easy', 'Medium', 'Hard'] },
    category: { type: String, required: true, trim: true },
    tags: { type: [String], default: [] },
    input_format: { type: String, default: '' },
    output_format: { type: String, default: '' },
    constraints: { type: String, default: '' },
    examples: { type: [exampleSchema], default: [] },
    starter_code: {
      python: { type: String, default: '' },
      cpp: { type: String, default: '' },
      java: { type: String, default: '' },
      c: { type: String, default: '' },
    },
    supported_languages: { type: [String], default: ['python', 'cpp', 'java', 'c'] },
    time_limit_ms: { type: Number, default: 2000, min: 500, max: 10000 },
    memory_limit_kb: { type: Number, default: 262144, min: 16384, max: 524288 },
    points: { type: Number, default: 10, min: 1 },
    total_submissions: { type: Number, default: 0, min: 0 },
    accepted_submissions: { type: Number, default: 0, min: 0 },
    is_published: { type: Boolean, default: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  schemaOptions
);

problemSchema.index({ difficulty: 1, category: 1 });
problemSchema.index({ tags: 1 });
problemSchema.index({ is_published: 1 });

export const Problem = mongoose.model('Problem', problemSchema);
