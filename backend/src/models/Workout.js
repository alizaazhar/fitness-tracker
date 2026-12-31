import mongoose from 'mongoose';

export const CATEGORIES = ['Strength', 'Cardio', 'HIIT', 'Mobility', 'Sports'];

const exerciseSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    sets: { type: Number, default: 0, min: 0, max: 100 },
    reps: { type: Number, default: 0, min: 0, max: 1000 },
    weight: { type: Number, default: 0, min: 0, max: 1000 }, // always stored in kg
    notes: { type: String, default: '', maxlength: 200 },
  },
  { _id: false }
);

const workoutSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, enum: CATEGORIES, default: 'Strength' },
    tags: { type: [String], default: [] },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD (user's local day)
    duration: { type: Number, default: 45, min: 1, max: 600 }, // minutes
    completed: { type: Boolean, default: false },
    notes: { type: String, default: '', maxlength: 1000 },
    exercises: { type: [exerciseSchema], default: [] },
  },
  { timestamps: true }
);

workoutSchema.index({ user: 1, date: -1 });

workoutSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user;
    return ret;
  },
});

export default mongoose.model('Workout', workoutSchema);
