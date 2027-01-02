import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const contestSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, minlength: 2, maxlength: 120 },
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 160 },
    description: { type: String, default: '' },
    rules: { type: String, default: '' },
    start_time: { type: Date, required: true },
    end_time: { type: Date, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Mixed'], default: 'Mixed' },
    is_published: { type: Boolean, default: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  schemaOptions
);

contestSchema.index({ start_time: -1, end_time: -1 });

export const Contest = mongoose.model('Contest', contestSchema);
