import { Router } from 'express';
import User from '../models/User.js';
import Workout from '../models/Workout.js';
import Meal from '../models/Meal.js';
import { wipeUserData } from '../models/Tracking.js';
import { protect, clearAuthCookie } from '../middleware/auth.js';
import { isEmail, isAvatar, passwordProblem, str } from '../middleware/validate.js';

const router = Router();
router.use(protect);

router.put('/me', async (req, res) => {
  const u = req.user;
  const b = req.body;
  if ('name' in b) { if (!str(b.name)) return res.status(400).json({ message: 'Name is required' }); u.name = str(b.name); }
  if ('email' in b) {
    const email = str(b.email).toLowerCase();
    if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email' });
    if (email !== u.email && (await User.findOne({ email }))) return res.status(409).json({ message: 'Email is already registered' });
    u.email = email;
  }
  if ('bio' in b) u.bio = str(b.bio).slice(0, 200);
  if ('location' in b) u.location = str(b.location).slice(0, 80);
  if ('gender' in b) { if (!['', 'Male', 'Female', 'Other'].includes(b.gender)) return res.status(400).json({ message: 'Invalid gender' }); u.gender = b.gender; }
  if ('age' in b) { if (b.age === '' || b.age == null) u.age = undefined; else if (Number.isFinite(+b.age) && +b.age >= 10 && +b.age <= 100) u.age = +b.age; else return res.status(400).json({ message: 'Age must be between 10 and 100' }); }
  if ('height' in b) { if (b.height === '' || b.height == null) u.height = undefined; else if (Number.isFinite(+b.height) && +b.height > 0 && +b.height <= 300) u.height = +b.height; else return res.status(400).json({ message: 'Invalid height' }); }
  if ('avatar' in b) { if (!isAvatar(b.avatar)) return res.status(400).json({ message: 'Profile picture must be a PNG, JPG, WEBP or GIF under 2 MB' }); u.avatar = b.avatar; }
  await u.save();
  res.json({ user: u.toPublic() });
});

router.put('/me/password', async (req, res) => {
  const { current, next } = req.body;
  const problem = passwordProblem(next);
  if (problem) return res.status(400).json({ message: problem.replace('Password', 'New password') });
  const user = await User.findById(req.user._id).select('+password');
  if (typeof current !== 'string' || !(await user.matchPassword(current))) return res.status(400).json({ message: 'Current password is incorrect' });
  user.password = next;
  await user.save();
  res.json({ ok: true });
});

router.delete('/me', async (req, res) => {
  if (req.user.role === 'admin' && (await User.countDocuments({ role: 'admin' })) <= 1) {
    return res.status(400).json({ message: 'You are the only admin and cannot delete your account' });
  }
  await Workout.deleteMany({ user: req.user._id });
  await Meal.deleteMany({ user: req.user._id });
  await wipeUserData(req.user._id);
  await User.deleteOne({ _id: req.user._id });
  clearAuthCookie(res);
  res.json({ ok: true });
});

export default router;
