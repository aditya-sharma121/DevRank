import mongoose from 'mongoose';
import { schemaOptions } from './schemaHelpers.js';

const commentSchema = new mongoose.Schema(
  {
    discussion_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Discussion', required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parent_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
    content: { type: String, required: true, minlength: 1, maxlength: 4000 },
    upvotes_count: { type: Number, default: 0 },
    is_deleted: { type: Boolean, default: false },
  },
  schemaOptions
);

commentSchema.index({ discussion_id: 1, created_at: 1 });

export const Comment = mongoose.model('Comment', commentSchema);
