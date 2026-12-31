import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import { Notification } from '../models/Tracking.js';
import { protect, signToken, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';
import { isEmail, isUsername, isAvatar, passwordProblem, str } from '../middleware/validate.js';

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many attempts. Please try again in a few minutes.' },
});

router.post('/register', limiter, async (req, res) => {
  const name = str(req.body.name);
  const username = str(req.body.username);
  const email = str(req.body.email).toLowerCase();
  const { password } = req.body;
  const avatar = req.body.avatar || '';

  if (!name) return res.status(400).json({ message: 'Name is required' });
  if (!isUsername(username)) return res.status(400).json({ message: 'Username must be 3-20 characters: letters, numbers, _ or .' });
  if (!isEmail(email)) return res.status(400).json({ message: 'Enter a valid email' });
  const pw = passwordProblem(password);
  if (pw) return res.status(400).json({ message: pw });
  if (!isAvatar(avatar)) return res.status(400).json({ message: 'Profile picture must be a PNG, JPG, WEBP or GIF under 2 MB' });

  const taken = await User.findOne({ username }).collation({ locale: 'en', strength: 2 });
  if (taken) return res.status(409).json({ message: 'Username is already taken' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email is already registered' });

  try {
    const user = await User.create({ name, username, email, password, avatar, lastLogin: new Date() });
    await Notification.create({ user: user._id, type: 'system', text: 'Welcome to Fitness Tracker! Log your first workout to get started.' }).catch(() => {});
    setAuthCookie(res, signToken(user));
    return res.status(201).json({ user: user.toPublic() });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Username or email is already registered' });
    throw err;
  }
});

router.post('/login', limiter, async (req, res) => {
  const identifier = str(req.body.identifier);
  const { password } = req.body;
  if (!identifier || typeof password !== 'string' || !password) return res.status(400).json({ message: 'Please fill in both fields' });

  const query = identifier.includes('@') ? { email: identifier.toLowerCase() } : { username: identifier };
  const user = await User.findOne(query).collation({ locale: 'en', strength: 2 }).select('+password');
  // Same message for unknown user and wrong password (no account enumeration)
  if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: 'Invalid username or password' });
  if (user.blocked) return res.status(403).json({ message: 'This account has been blocked. Contact support.' });

  user.lastLogin = new Date();
  await user.save();
  setAuthCookie(res, signToken(user));
  return res.json({ user: user.toPublic() });
});

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', protect, (req, res) => res.json({ user: req.user.toPublic() }));

export default router;
