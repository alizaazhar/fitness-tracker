import mongoose from 'mongoose';

export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

const itemSchema = new mongoose.Schema(
  {
    food: { type: String, required: true, trim: true, maxlength: 80 },
    qty: { type: Number, default: 1, min: 0, max: 10000 },
    unit: { type: String, default: 'serving', trim: true, maxlength: 30 },
    calories: { type: Number, default: 0, min: 0, max: 20000 },
    protein: { type: Number, default: 0, min: 0, max: 2000 },
    carbs: { type: Number, default: 0, min: 0, max: 2000 },
    fat: { type: Number, default: 0, min: 0, max: 2000 },
  },
  { _id: false }
);

const mealSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // user's local day
    mealType: { type: String, enum: MEAL_TYPES, required: true },
    items: { type: [itemSchema], default: [] },
  },
  { timestamps: true }
);

mealSchema.index({ user: 1, date: -1 });

mealSchema.set('toJSON', {
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user;
    return ret;
  },
});

export default mongoose.model('Meal', mealSchema);
