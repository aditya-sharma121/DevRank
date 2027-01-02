import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const discussionSchema = new mongoose.Schema(
  {
    problem_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem', default: null },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 200 },
    content: { type: String, required: true, minlength: 5, maxlength: 10000 },
    category: {
      type: String,
      enum: ['Question', 'Solution', 'Tip', 'General', 'Bug Report'],
      default: 'General',
    },
    tags: { type: [String], default: [] },
    language: { type: String, enum: ['python', 'cpp', 'java', 'c', null], default: null },
    upvotes_count: { type: Number, default: 0 },
    comments_count: { type: Number, default: 0 },
    is_pinned: { type: Boolean, default: false },
    is_locked: { type: Boolean, default: false },
  },
  schemaOptions
);

discussionSchema.index({ problem_id: 1, created_at: -1 });
discussionSchema.index({ is_pinned: -1, upvotes_count: -1 });

export const Discussion = mongoose.model('Discussion', discussionSchema);
