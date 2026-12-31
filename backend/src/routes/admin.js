import { Router } from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Workout from '../models/Workout.js';
import Meal from '../models/Meal.js';
import { Ticket, Progress, wipeUserData, TICKET_STATUS } from '../models/Tracking.js';
import ContactMessage from '../models/ContactMessage.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { str } from '../middleware/validate.js';

const router = Router();
router.use(protect, adminOnly);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validId = (id) => mongoose.isValidObjectId(id);

router.get('/stats', async (req, res) => {
  const now = new Date();
  const weekAgo = new Date(now - 7 * 864e5);
  const start = new Date(now); start.setDate(start.getDate() - 13); start.setHours(0, 0, 0, 0);

  const [total, blocked, admins, newThisWeek, activeWeek, newMessages, perDay, recent, workouts, meals, progressEntries, openTickets] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ blocked: true }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    User.countDocuments({ lastLogin: { $gte: weekAgo } }),
    ContactMessage.countDocuments({ status: 'new' }),
    User.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    User.find().sort({ createdAt: -1 }).limit(6),
    Workout.countDocuments(),
    Meal.countDocuments(),
    Progress.countDocuments(),
    Ticket.countDocuments({ status: { $ne: 'Resolved' } }),
  ]);

  const map = Object.fromEntries(perDay.map((d) => [d._id, d.count]));
  const signups = [...Array(14)].map((_, i) => {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { date: key, count: map[key] || 0 };
  });

  res.json({ total, blocked, admins, active: total - blocked, newThisWeek, activeWeek, newMessages, openTickets, workouts, meals, progressEntries, signups, recent: recent.map((u) => u.toPublic()) });
});

router.get('/users', async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const search = str(req.query.search);
  const filter = {};
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { username: rx }, { email: rx }];
  }
  if (['user', 'admin'].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.status === 'blocked') filter.blocked = true;
  if (req.query.status === 'active') filter.blocked = false;

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
  ]);
  res.json({ users: users.map((u) => u.toPublic()), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

router.patch('/users/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid user id' });
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  const self = user._id.equals(req.user._id);

  if ('blocked' in req.body) {
    if (self) return res.status(400).json({ message: 'You cannot block yourself' });
    user.blocked = !!req.body.blocked;
  }
  if ('role' in req.body) {
    if (!['user', 'admin'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role' });
    if (self && req.body.role !== 'admin') return res.status(400).json({ message: 'You cannot remove your own admin role' });
    user.role = req.body.role;
  }
  await user.save();
  res.json({ user: user.toPublic() });
});

router.delete('/users/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid user id' });
  if (req.params.id === req.user._id.toString()) return res.status(400).json({ message: 'You cannot delete your own account here' });
  await Workout.deleteMany({ user: req.params.id });
  await Meal.deleteMany({ user: req.params.id });
  await wipeUserData(req.params.id);
  const result = await User.deleteOne({ _id: req.params.id });
  if (!result.deletedCount) return res.status(404).json({ message: 'User not found' });
  res.json({ ok: true });
});

router.get('/messages', async (req, res) => {
  const filter = ['new', 'read', 'resolved'].includes(req.query.status) ? { status: req.query.status } : {};
  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).limit(200);
  res.json({ messages: messages.map((m) => ({ id: m._id.toString(), name: m.name, email: m.email, subject: m.subject, message: m.message, status: m.status, date: m.createdAt })) });
});

router.patch('/messages/:id', async (req, res) => {
  if (!validId(req.params.id) || !['new', 'read', 'resolved'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid request' });
  const m = await ContactMessage.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!m) return res.status(404).json({ message: 'Message not found' });
  res.json({ ok: true });
});

router.delete('/messages/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  await ContactMessage.deleteOne({ _id: req.params.id });
  res.json({ ok: true });
});

/* ----- support tickets ----- */
router.get('/tickets', async (req, res) => {
  const filter = TICKET_STATUS.includes(req.query.status) ? { status: req.query.status } : {};
  const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).limit(200).populate('user', 'name username email');
  res.json({ tickets: tickets.map((t) => ({ ...t.toJSON(), user: t.user ? { id: t.user._id.toString(), name: t.user.name, username: t.user.username, email: t.user.email } : null })) });
});

router.patch('/tickets/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  const patch = {};
  if ('status' in req.body) { if (!TICKET_STATUS.includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' }); patch.status = req.body.status; }
  if ('reply' in req.body) { if (typeof req.body.reply !== 'string' || req.body.reply.length > 3000) return res.status(400).json({ message: 'Reply is too long' }); patch.reply = req.body.reply.trim(); }
  const t = await Ticket.findByIdAndUpdate(req.params.id, patch, { new: true });
  if (!t) return res.status(404).json({ message: 'Ticket not found' });
  if (patch.reply || patch.status === 'Resolved') {
    const { Notification } = await import('../models/Tracking.js');
    await Notification.create({ user: t.user, type: 'system', text: patch.status === 'Resolved' ? `Your ticket "${t.subject}" was marked resolved.` : `Support replied to your ticket "${t.subject}".` });
  }
  res.json({ ok: true });
});

router.delete('/tickets/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  await Ticket.deleteOne({ _id: req.params.id });
  res.json({ ok: true });
});

export default router;
