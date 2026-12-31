import mongoose from 'mongoose';

const { Schema, model } = mongoose;
const ref = { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true };
const dateStr = { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ };
const ymd = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

const toJSON = (extra) => ({
  transform: (doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.user;
    return extra ? extra(ret) : ret;
  },
});

/* ---------- Progress (body measurements + performance) ---------- */
export const PROGRESS_FIELDS = { weight: [1, 700], bodyFat: [1, 80], chest: [1, 400], waist: [1, 400], arms: [1, 200], runTime5k: [1, 300], benchMax: [1, 1000] };
const progressSchema = new Schema(
  {
    user: ref,
    date: dateStr,
    ...Object.fromEntries(Object.entries(PROGRESS_FIELDS).map(([k, [min, max]]) => [k, { type: Number, min, max }])),
  },
  { timestamps: true }
);
progressSchema.index({ user: 1, date: -1 });
progressSchema.set('toJSON', toJSON((ret) => {
  // the UI expects '' for fields that were left empty
  Object.keys(PROGRESS_FIELDS).forEach((k) => { if (ret[k] == null) ret[k] = ''; });
  return ret;
}));
export const Progress = model('Progress', progressSchema);

/* ---------- Reminders ---------- */
export const REMINDER_TYPES = ['Workout', 'Meal', 'Goal', 'Water', 'Other'];
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const reminderSchema = new Schema(
  {
    user: ref,
    title: { type: String, required: true, trim: true, maxlength: 80 },
    type: { type: String, enum: REMINDER_TYPES, default: 'Workout' },
    time: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    days: { type: [String], default: [] },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);
reminderSchema.set('toJSON', toJSON());
export const Reminder = model('Reminder', reminderSchema);

/* ---------- Notifications ---------- */
export const NOTIF_TYPES = ['workout', 'goal', 'follower', 'forum', 'reminder', 'system'];
const notificationSchema = new Schema(
  {
    user: ref,
    type: { type: String, enum: NOTIF_TYPES, default: 'system' },
    text: { type: String, required: true, trim: true, maxlength: 300 },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);
notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.set('toJSON', toJSON((ret) => { ret.date = ret.createdAt; delete ret.createdAt; delete ret.updatedAt; return ret; }));
export const Notification = model('Notification', notificationSchema);

/* ---------- Support tickets ---------- */
export const TICKET_STATUS = ['Open', 'In progress', 'Resolved'];
const ticketSchema = new Schema(
  {
    user: ref,
    kind: { type: String, enum: ['help', 'bug', 'feedback'], default: 'help' },
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 3000 },
    priority: { type: String, enum: ['Low', 'Normal', 'High', 'Critical'], default: 'Normal' },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    status: { type: String, enum: TICKET_STATUS, default: 'Open' },
    reply: { type: String, default: '', maxlength: 3000 },
  },
  { timestamps: true }
);
ticketSchema.set('toJSON', toJSON((ret) => { ret.date = ymd(ret.createdAt); ret.createdAt = undefined; return ret; }));
export const Ticket = model('Ticket', ticketSchema);

/* ---------- Follows (user -> user) ---------- */
const followSchema = new Schema({ user: ref, following: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true } }, { timestamps: true });
followSchema.index({ user: 1, following: 1 }, { unique: true });
export const Follow = model('Follow', followSchema);

/** Delete everything a user owns (used when an account is removed). */
export async function wipeUserData(userId) {
  await Promise.all([
    Progress.deleteMany({ user: userId }), Reminder.deleteMany({ user: userId }), Notification.deleteMany({ user: userId }),
    Ticket.deleteMany({ user: userId }), Follow.deleteMany({ $or: [{ user: userId }, { following: userId }] }),
  ]);
}
