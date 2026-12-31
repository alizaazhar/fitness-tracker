import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import ContactMessage from '../models/ContactMessage.js';
import { isEmail, str } from '../middleware/validate.js';

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, message: { message: 'Too many messages. Please try again later.' } });

router.post('/', limiter, async (req, res) => {
  const name = str(req.body.name);
  const email = str(req.body.email).toLowerCase();
  const subject = str(req.body.subject) || 'General question';
  const message = str(req.body.message);
  if (!name) return res.status(400).json({ message: 'Please enter your name' });
  if (!isEmail(email)) return res.status(400).json({ message: 'Please enter a valid email' });
  if (message.length < 10) return res.status(400).json({ message: 'Message should be at least 10 characters' });
  await ContactMessage.create({ name, email, subject: subject.slice(0, 80), message });
  res.status(201).json({ ok: true });
});

export default router;
