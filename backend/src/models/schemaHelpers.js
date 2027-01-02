import mongoose from 'mongoose';

const baseJsonTransform = (_doc, ret) => {
  ret.id = ret._id ? ret._id.toString() : ret.id;
  delete ret._id;
  delete ret.__v;
  return ret;
};

export const schemaOptions = {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  toJSON: { virtuals: true, transform: baseJsonTransform },
  toObject: { virtuals: true, transform: baseJsonTransform },
};

export const isValidObjectId = (val) => mongoose.Types.ObjectId.isValid(val);
