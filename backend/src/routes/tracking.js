import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { Progress, Reminder, Notification, Ticket, Follow, PROGRESS_FIELDS, REMINDER_TYPES, DAYS, NOTIF_TYPES } from '../models/Tracking.js';
import { protect } from '../middleware/auth.js';
import { str } from '../middleware/validate.js';

const router = Router();
router.use(protect);

const validId = (id) => mongoose.isValidObjectId(id);
const validDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d));
const isNum = (v, min, max) => v !== '' && v != null && Number.isFinite(+v) && +v >= min && +v <= max;
const has = (b, k) => Object.prototype.hasOwnProperty.call(b, k);

/* ===== cleaners: whitelist + validate. Return { error } or { value } ===== */
function cleanProgress(b, partial) {
  const out = {};
  if (!partial || has(b, 'date')) { if (!validDate(b.date)) return { error: 'Please choose a valid date' }; out.date = b.date; }
  for (const [k, [min, max]] of Object.entries(PROGRESS_FIELDS)) {
    if (!has(b, k)) continue;
    if (b[k] === '' || b[k] == null) { out[k] = null; continue; }
    if (!isNum(b[k], min, max)) return { error: `${k} must be between ${min} and ${max}` };
    out[k] = +b[k];
  }
  if (!partial && !Object.keys(PROGRESS_FIELDS).some((k) => out[k] != null)) return { error: 'Enter at least one measurement' };
  return { value: out };
}

function cleanReminder(b, partial) {
  const out = {};
  if (!partial || has(b, 'title')) { const t = str(b.title); if (!t) return { error: 'Please give the reminder a title' }; if (t.length > 80) return { error: 'Title is too long' }; out.title = t; }
  if (!partial || has(b, 'time')) { if (typeof b.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)) return { error: 'Choose a valid time' }; out.time = b.time; }
  if (has(b, 'type')) { if (!REMINDER_TYPES.includes(b.type)) return { error: 'Invalid reminder type' }; out.type = b.type; }
  if (has(b, 'days')) { if (!Array.isArray(b.days) || !b.days.every((d) => DAYS.includes(d))) return { error: 'Invalid days' }; out.days = DAYS.filter((d) => b.days.includes(d)); }
  if (has(b, 'enabled')) out.enabled = !!b.enabled;
  if (!partial && (!out.days || out.days.length === 0)) return { error: 'Pick at least one day' };
  return { value: out };
}

/** Standard CRUD for a per-user collection */
function crud(path, Model, clean, key, { bulk = true } = {}) {
  router.get(path, async (req, res) => res.json({ [key]: await Model.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 }) }));
  router.post(path, async (req, res) => {
    const { error, value } = clean(req.body || {}, false);
    if (error) return res.status(400).json({ message: error });
    res.status(201).json({ item: await Model.create({ ...value, user: req.user._id }) });
  });
  if (bulk) {
    router.post(`${path}/bulk`, async (req, res) => {
      const list = req.body?.items;
      if (!Array.isArray(list) || !list.length || list.length > 300) return res.status(400).json({ message: 'Send between 1 and 300 items' });
      const docs = [];
      for (const it of list) { const { error, value } = clean(it || {}, false); if (error) return res.status(400).json({ message: error }); docs.push({ ...value, user: req.user._id }); }
      res.status(201).json({ items: await Model.insertMany(docs) });
    });
  }
  router.put(`${path}/:id`, async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const { error, value } = clean(req.body || {}, true);
    if (error) return res.status(400).json({ message: error });
    const item = await Model.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: value }, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json({ item });
  });
  router.delete(`${path}/:id`, async (req, res) => {
    if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
    const r = await Model.deleteOne({ _id: req.params.id, user: req.user._id });
    if (!r.deletedCount) return res.status(404).json({ message: 'Not found' });
    res.json({ ok: true });
  });
  router.delete(path, async (req, res) => { const r = await Model.deleteMany({ user: req.user._id }); res.json({ ok: true, deleted: r.deletedCount }); });
}
crud('/progress', Progress, cleanProgress, 'items');
crud('/reminders', Reminder, cleanReminder, 'items');

/* ===== Notifications ===== */
router.post('/notifications', async (req, res) => {
  const text = str(req.body?.text); const type = NOTIF_TYPES.includes(req.body?.type) ? req.body.type : 'system';
  if (!text) return res.status(400).json({ message: 'Text is required' });
  res.status(201).json({ item: await Notification.create({ user: req.user._id, type, text: text.slice(0, 300) }) });
});
router.post('/notifications/read-all', async (req, res) => { await Notification.updateMany({ user: req.user._id, read: false }, { read: true }); res.json({ ok: true }); });
router.patch('/notifications/:id', async (req, res) => {
  if (!validId(req.params.id) || typeof req.body?.read !== 'boolean') return res.status(400).json({ message: 'Invalid request' });
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { read: req.body.read }, { new: true });
  if (!n) return res.status(404).json({ message: 'Not found' });
  res.json({ item: n });
});
router.delete('/notifications/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  await Notification.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ ok: true });
});

/* ===== Support tickets (user side) ===== */
router.post('/tickets', async (req, res) => {
  const b = req.body || {};
  const subject = str(b.subject); const message = str(b.message);
  if (!subject) return res.status(400).json({ message: 'Please add a subject' });
  if (message.length < 10) return res.status(400).json({ message: 'Message should be at least 10 characters' });
  if (!['help', 'bug', 'feedback'].includes(b.kind)) return res.status(400).json({ message: 'Invalid ticket type' });
  const priority = ['Low', 'Normal', 'High', 'Critical'].includes(b.priority) ? b.priority : 'Normal';
  const rating = isNum(b.rating, 0, 5) ? Math.round(+b.rating) : 0;
  res.status(201).json({ item: await Ticket.create({ user: req.user._id, kind: b.kind, subject: subject.slice(0, 120), message: message.slice(0, 3000), priority, rating }) });
});

/* ===== Settings + goals (stored on the user) ===== */
const bool = (v, d) => (typeof v === 'boolean' ? v : d);
function cleanSettings(s = {}) {
  return {
    theme: ['dark', 'light'].includes(s.theme) ? s.theme : 'dark',
    units: ['metric', 'imperial'].includes(s.units) ? s.units : 'metric',
    notifications: Object.fromEntries(['workout', 'goal', 'follower', 'forum', 'reminders', 'email'].map((k) => [k, bool(s.notifications?.[k], k !== 'email')])),
    privacy: { publicProfile: bool(s.privacy?.publicProfile, true), shareProgress: bool(s.privacy?.shareProgress, false), analytics: bool(s.privacy?.analytics, true) },
  };
}
router.put('/settings', async (req, res) => {
  const b = req.body || {};
  if (b.settings) req.user.settings = cleanSettings(b.settings);
  if (b.goals) {
    const g = {};
    if (has(b.goals, 'workoutsPerWeek')) { if (!isNum(b.goals.workoutsPerWeek, 1, 14)) return res.status(400).json({ message: 'Workouts per week must be between 1 and 14' }); g.workoutsPerWeek = Math.round(+b.goals.workoutsPerWeek); }
    if (has(b.goals, 'targetWeight')) { if (!isNum(b.goals.targetWeight, 20, 400)) return res.status(400).json({ message: 'Target weight is not valid' }); g.targetWeight = +b.goals.targetWeight; }
    req.user.goals = { ...(req.user.toObject().goals || {}), ...g };
  }
  await req.user.save();
  res.json({ settings: req.user.settings, goals: req.user.goals });
});

/* ===== People: search + follow ===== */
router.get('/people', async (req, res) => {
  const q = str(req.query.q).slice(0, 40);
  const filter = { _id: { $ne: req.user._id }, blocked: false, 'settings.privacy.publicProfile': { $ne: false } };
  if (q) { const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'); filter.$or = [{ name: rx }, { username: rx }, { bio: rx }, { location: rx }]; }
  const users = await User.find(filter).sort({ createdAt: -1 }).limit(30);
  const ids = users.map((u) => u._id);
  const [counts, mine] = await Promise.all([
    Follow.aggregate([{ $match: { following: { $in: ids } } }, { $group: { _id: '$following', n: { $sum: 1 } } }]),
    Follow.find({ user: req.user._id, following: { $in: ids } }),
  ]);
  const cm = Object.fromEntries(counts.map((c) => [c._id.toString(), c.n]));
  const fm = new Set(mine.map((f) => f.following.toString()));
  res.json({ people: users.map((u) => ({ id: u._id.toString(), name: u.name, username: u.username, bio: u.bio, location: u.location, avatar: u.avatar, followers: cm[u._id.toString()] || 0, following: fm.has(u._id.toString()) })) });
});

router.post('/people/:id/follow', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid user' });
  if (req.params.id === req.user._id.toString()) return res.status(400).json({ message: 'You cannot follow yourself' });
  const target = await User.findById(req.params.id);
  if (!target || target.blocked) return res.status(404).json({ message: 'User not found' });
  const existing = await Follow.findOne({ user: req.user._id, following: target._id });
  if (existing) { await existing.deleteOne(); return res.json({ following: false }); }
  await Follow.create({ user: req.user._id, following: target._id });
  if (target.settings?.notifications?.follower !== false) await Notification.create({ user: target._id, type: 'follower', text: `${req.user.name} started following you.` });
  res.json({ following: true });
});

/* ===== Bootstrap: everything the dashboard needs in one call ===== */
router.get('/data', async (req, res) => {
  const uid = req.user._id;
  const [progress, reminders, notifications, tickets, follows, followers] = await Promise.all([
    Progress.find({ user: uid }).sort({ date: -1 }),
    Reminder.find({ user: uid }).sort({ createdAt: 1 }),
    Notification.find({ user: uid }).sort({ createdAt: -1 }).limit(100),
    Ticket.find({ user: uid }).sort({ createdAt: -1 }),
    Follow.find({ user: uid }),
    Follow.countDocuments({ following: uid }),
  ]);
  res.json({
    progress, reminders, notifications, tickets, following: follows.map((f) => f.following.toString()), followers,
    settings: req.user.settings || null, goals: req.user.goals || {}, nutritionGoals: req.user.nutritionGoals || {},
  });
});

export default router;
