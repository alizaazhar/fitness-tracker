import { Router } from 'express';
import mongoose from 'mongoose';
import Meal, { MEAL_TYPES } from '../models/Meal.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const num = (v, min, max) => v !== '' && v !== null && v !== undefined && Number.isFinite(+v) && +v >= min && +v <= max;
const validId = (id) => mongoose.isValidObjectId(id);
const validDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));

/** Validate + clean a meal body. Only whitelisted fields are copied (clients can never set `user`). */
function clean(b, partial) {
  const out = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(b, k);

  if (!partial || has('date')) {
    if (!validDate(b.date)) return { error: 'Please choose a valid date' };
    out.date = b.date;
  }
  if (!partial || has('mealType')) {
    if (!MEAL_TYPES.includes(b.mealType)) return { error: 'Choose a meal type' };
    out.mealType = b.mealType;
  }
  if (!partial || has('items')) {
    if (!Array.isArray(b.items) || b.items.length > 30) return { error: 'A meal can have up to 30 food items' };
    const items = [];
    for (const i of b.items) {
      const food = typeof i?.food === 'string' ? i.food.trim() : '';
      if (!food) continue; // skip empty rows
      if (food.length > 80) return { error: 'Food name is too long (max 80 characters)' };
      const f = { food, qty: i.qty ?? 1, unit: typeof i.unit === 'string' && i.unit.trim() ? i.unit.trim().slice(0, 30) : 'serving' };
      if (!num(f.qty, 0, 10000)) return { error: `Quantity for "${food}" is not valid` };
      for (const [k, max] of [['calories', 20000], ['protein', 2000], ['carbs', 2000], ['fat', 2000]]) {
        const v = i[k] === '' || i[k] == null ? 0 : i[k];
        if (!num(v, 0, max)) return { error: `${k[0].toUpperCase() + k.slice(1)} for "${food}" must be between 0 and ${max}` };
        f[k] = +v;
      }
      f.qty = +f.qty;
      items.push(f);
    }
    if (items.length === 0) return { error: 'Add at least one food item' };
    out.items = items;
  }
  return { value: out };
}

/* ----- daily nutrition goals (stored on the user) ----- */
router.get('/goals', async (req, res) => {
  res.json({ goals: req.user.nutritionGoals || {} });
});

router.put('/goals', async (req, res) => {
  const b = req.body || {};
  const g = {};
  for (const [k, max] of [['calories', 20000], ['protein', 2000], ['carbs', 2000], ['fat', 2000]]) {
    if (!num(b[k], 1, max)) return res.status(400).json({ message: `${k[0].toUpperCase() + k.slice(1)} goal must be between 1 and ${max}` });
    g[k] = Math.round(+b[k]);
  }
  req.user.nutritionGoals = g;
  await req.user.save();
  res.json({ goals: g });
});

/* ----- meals ----- */
// List my meals (optional ?from=YYYY-MM-DD&to=YYYY-MM-DD)
router.get('/', async (req, res) => {
  const q = { user: req.user._id };
  const { from, to } = req.query;
  if (from || to) {
    q.date = {};
    if (from) { if (!validDate(from)) return res.status(400).json({ message: 'Invalid from date' }); q.date.$gte = from; }
    if (to) { if (!validDate(to)) return res.status(400).json({ message: 'Invalid to date' }); q.date.$lte = to; }
  }
  const meals = await Meal.find(q).sort({ date: -1, createdAt: 1 });
  res.json({ meals });
});

router.post('/', async (req, res) => {
  const { error, value } = clean(req.body || {}, false);
  if (error) return res.status(400).json({ message: error });
  const meal = await Meal.create({ ...value, user: req.user._id });
  res.status(201).json({ meal });
});

router.post('/bulk', async (req, res) => {
  const items = req.body?.meals;
  if (!Array.isArray(items) || items.length === 0 || items.length > 500) return res.status(400).json({ message: 'Send between 1 and 500 meals' });
  const docs = [];
  for (const it of items) {
    const { error, value } = clean(it || {}, false);
    if (error) return res.status(400).json({ message: error });
    docs.push({ ...value, user: req.user._id });
  }
  const meals = await Meal.insertMany(docs);
  res.status(201).json({ meals });
});

router.put('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid meal id' });
  const { error, value } = clean(req.body || {}, true);
  if (error) return res.status(400).json({ message: error });
  const meal = await Meal.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: value }, { new: true, runValidators: true });
  if (!meal) return res.status(404).json({ message: 'Meal not found' });
  res.json({ meal });
});

router.delete('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid meal id' });
  const r = await Meal.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!r.deletedCount) return res.status(404).json({ message: 'Meal not found' });
  res.json({ ok: true });
});

router.delete('/', async (req, res) => {
  const r = await Meal.deleteMany({ user: req.user._id });
  res.json({ ok: true, deleted: r.deletedCount });
});

export default router;
