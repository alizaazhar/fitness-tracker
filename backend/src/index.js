import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Workout from './models/Workout.js';
import ContactMessage from './models/ContactMessage.js';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import adminRoutes from './routes/admin.js';
import contactRoutes from './routes/contact.js';
import workoutRoutes from './routes/workouts.js';
import mealRoutes from './routes/meals.js';
import trackingRoutes from './routes/tracking.js';
import { Progress, Reminder, Notification, Ticket, Follow } from './models/Tracking.js';
import Meal from './models/Meal.js';
import { rateLimit } from 'express-rate-limit';

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET must be set in backend/.env and be at least 32 characters.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '3mb' })); // profile picture is sent as a small data URL
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/workouts', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600 }), workoutRoutes);
app.use('/api/meals', rateLimit({ windowMs: 15 * 60 * 1000, limit: 600 }), mealRoutes);
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 1500 }), trackingRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Image is too large' });
  if (err instanceof SyntaxError) return res.status(400).json({ message: 'Invalid request body' });
  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on the server' });
});

async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_USERNAME, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  if (await User.exists({ role: 'admin' })) return;
  await User.create({ name: ADMIN_NAME || 'Admin', username: ADMIN_USERNAME || 'admin', email: ADMIN_EMAIL.toLowerCase(), password: ADMIN_PASSWORD, role: 'admin' });
  console.log(`Admin account created: ${ADMIN_EMAIL}  (change this password after first login)`);
}

export async function start() {
  await connectDB();
  // Create database + all collections (users, workouts, meals, contactmessages) on first start
  for (const M of [User, Workout, Meal, Progress, Reminder, Notification, Ticket, Follow, ContactMessage]) { await M.createCollection().catch(() => {}); await M.syncIndexes(); }
  await seedAdmin().catch((e) => console.error(`Could not create the default admin (${e.message}). Run: npm run set-admin -- <email> <password>`));
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
}

start().catch((e) => { console.error('Failed to start:', e.message); process.exit(1); });
