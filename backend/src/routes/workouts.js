import { Router } from 'express';
import mongoose from 'mongoose';
import Workout, { CATEGORIES } from '../models/Workout.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const num = (v, min, max) => Number.isFinite(+v) && v !== '' && v !== null && +v >= min && +v <= max;

/**
 * Validate + clean a workout body.
 * partial=true (PUT) only checks the fields that were sent; partial=false (POST) requires name and date.
 * Only whitelisted fields are copied, so clients can never set `user`, `_id`, etc.
 */
function clean(b, partial) {
  const out = {};
  const has = (k) => Object.prototype.hasOwnProperty.call(b, k);

  if (!partial || has('name')) {
    const name = typeof b.name === 'string' ? b.name.trim() : '';
    if (!name) return { error: 'Please give the workout a name' };
    if (name.length > 80) return { error: 'Workout name is too long (max 80 characters)' };
    out.name = name;
  }
  if (!partial || has('date')) {
    if (typeof b.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.date) || Number.isNaN(Date.parse(b.date))) return { error: 'Please choose a valid date' };
    out.date = b.date;
  }
  if (has('category')) {
    if (!CATEGORIES.includes(b.category)) return { error: 'Invalid category' };
    out.category = b.category;
  }
  if (has('tags')) {
    if (!Array.isArray(b.tags) || b.tags.length > 10) return { error: 'You can add up to 10 tags' };
    out.tags = [...new Set(b.tags.filter((t) => typeof t === 'string').map((t) => t.trim().toLowerCase().replace(/^#/, '').slice(0, 30)).filter(Boolean))];
  }
  if (has('duration')) {
    if (!num(b.duration, 1, 600)) return { error: 'Duration must be between 1 and 600 minutes' };
    out.duration = +b.duration;
  }
  if (has('completed')) out.completed = !!b.completed;
  if (has('notes')) {
    if (typeof b.notes !== 'string' || b.notes.length > 1000) return { error: 'Notes are too long (max 1000 characters)' };
    out.notes = b.notes.trim();
  }
  if (has('exercises')) {
    if (!Array.isArray(b.exercises) || b.exercises.length > 30) return { error: 'A workout can have up to 30 exercises' };
    const list = [];
    for (const e of b.exercises) {
      const name = typeof e?.name === 'string' ? e.name.trim() : '';
      if (!name) continue; // skip empty rows
      if (name.length > 80) return { error: 'Exercise name is too long' };
      const sets = e.sets === '' || e.sets == null ? 0 : e.sets;
      const reps = e.reps === '' || e.reps == null ? 0 : e.reps;
      const weight = e.weight === '' || e.weight == null ? 0 : e.weight;
      if (!num(sets, 0, 100)) return { error: `Sets for "${name}" must be between 0 and 100` };
      if (!num(reps, 0, 1000)) return { error: `Reps for "${name}" must be between 0 and 1000` };
      if (!num(weight, 0, 1000)) return { error: `Weight for "${name}" must be between 0 and 1000 kg` };
      list.push({ name, sets: +sets, reps: +reps, weight: +weight, notes: typeof e.notes === 'string' ? e.notes.trim().slice(0, 200) : '' });
    }
    if (list.length === 0) return { error: 'Add at least one exercise' };
    out.exercises = list;
  } else if (!partial) {
    return { error: 'Add at least one exercise' };
  }
  return { value: out };
}

const validId = (id) => mongoose.isValidObjectId(id);

// List my workouts
router.get('/', async (req, res) => {
  const workouts = await Workout.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 });
  res.json({ workouts });
});

// Create
router.post('/', async (req, res) => {
  const { error, value } = clean(req.body || {}, false);
  if (error) return res.status(400).json({ message: error });
  const workout = await Workout.create({ ...value, user: req.user._id });
  res.status(201).json({ workout });
});

// Bulk create (used by "Load demo data")
router.post('/bulk', async (req, res) => {
  const items = req.body?.workouts;
  if (!Array.isArray(items) || items.length === 0 || items.length > 200) return res.status(400).json({ message: 'Send between 1 and 200 workouts' });
  const docs = [];
  for (const it of items) {
    const { error, value } = clean(it || {}, false);
    if (error) return res.status(400).json({ message: error });
    docs.push({ ...value, user: req.user._id });
  }
  const workouts = await Workout.insertMany(docs);
  res.status(201).json({ workouts });
});

// Update (only the fields you send); users can only touch their own workouts
router.put('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid workout id' });
  const { error, value } = clean(req.body || {}, true);
  if (error) return res.status(400).json({ message: error });
  const workout = await Workout.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: value }, { new: true, runValidators: true });
  if (!workout) return res.status(404).json({ message: 'Workout not found' });
  res.json({ workout });
});

// Delete one
router.delete('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid workout id' });
  const result = await Workout.deleteOne({ _id: req.params.id, user: req.user._id });
  if (!result.deletedCount) return res.status(404).json({ message: 'Workout not found' });
  res.json({ ok: true });
});

// Delete all of mine
router.delete('/', async (req, res) => {
  const result = await Workout.deleteMany({ user: req.user._id });
  res.json({ ok: true, deleted: result.deletedCount });
});

export default router;
