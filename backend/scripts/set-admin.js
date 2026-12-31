/*
  Fix or create the admin account safely (the password is hashed with bcrypt, exactly like the app does).

  Usage (run inside the backend folder, MongoDB must be running):
    node scripts/set-admin.js admin@gmail.com YourNewPassword123

  - If a user with that email exists  -> it becomes admin, unblocked, with the new password.
  - Else if an admin already exists   -> its email and password are changed.
  - Else                              -> a new admin is created.
*/
import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.js';

const [emailArg, password, username = 'admin'] = process.argv.slice(2);
const email = (emailArg || '').trim().toLowerCase();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length < 8) {
  console.error('Usage: node scripts/set-admin.js <email> <password (min 8 chars)> [username]');
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });

  let user = await User.findOne({ email });
  if (!user) user = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });

  if (user) {
    user.email = email;
    user.password = password; // hashed automatically on save
    user.role = 'admin';
    user.blocked = false;
    await user.save();
    console.log(`Updated admin: ${user.email} (username: ${user.username})`);
  } else {
    user = await User.create({ name: 'Admin', username, email, password, role: 'admin' });
    console.log(`Created admin: ${user.email} (username: ${user.username})`);
  }
  console.log('You can now log in with this email and password.');
} catch (e) {
  console.error('Failed:', e.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
