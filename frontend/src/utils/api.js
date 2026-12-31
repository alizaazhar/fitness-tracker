/*
  Data layer.
  - VITE_USE_MOCK=true -> browser localStorage demo (no backend)
  - default            -> Express + MongoDB backend (utils/apiRemote.js, proxied to :5000)
  Components never change: they only call `api.*`.
*/
import { demoHash, uid, localISO, validateEmail } from './helpers';
import { api as remote } from './apiRemote';

// Real backend by default. Set VITE_USE_MOCK=true in frontend/.env to use browser-only demo data.
const useRemote = import.meta.env.VITE_USE_MOCK !== 'true';

const K = { users: 'ft_users', session: 'ft_session', msgs: 'ft_messages', tickets: 'ft_tickets', follows: 'ft_follows', w: (id) => `ft_workouts_${id}` };
const read = (k, f) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : f; } catch { return f; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full */ } };
const fail = (m) => { throw new Error(m); };
const strip = ({ password, ...u }) => u;
const iso = (daysAgo = 0) => new Date(Date.now() - daysAgo * 864e5).toISOString();

const blank = { avatar: '', bio: '', age: '', gender: '', height: '', location: '', blocked: false };

function users() {
  let list = read(K.users, null);
  if (!list) {
    list = [
      { id: 'admin-1', name: 'Admin', username: 'admin', email: 'admin@fitnesstracker.app', password: demoHash('Admin@12345'), role: 'admin', joined: iso(40), lastLogin: iso(0), ...blank },
      { id: 'demo-1', name: 'Demo Athlete', username: 'demo', email: 'demo@fitnesstracker.app', password: demoHash('Demo@12345'), role: 'user', joined: iso(20), lastLogin: iso(1), ...blank, bio: 'Training for my first half marathon.' },
      { id: 's-1', name: 'Ayesha Khan', username: 'ayesha.lifts', email: 'ayesha@example.com', password: demoHash('User@12345'), role: 'user', joined: iso(9), lastLogin: iso(2), ...blank },
      { id: 's-2', name: 'Bilal Ahmed', username: 'bilalruns', email: 'bilal@example.com', password: demoHash('User@12345'), role: 'user', joined: iso(5), lastLogin: iso(3), ...blank },
      { id: 's-3', name: 'Sara Malik', username: 'sara.moves', email: 'sara@example.com', password: demoHash('User@12345'), role: 'user', joined: iso(2), lastLogin: iso(0), ...blank },
    ];
    write(K.users, list);
  }
  return list;
}
const saveUsers = (l) => write(K.users, l);
const sessionId = () => read(K.session, null);
function me() {
  const u = users().find((x) => x.id === sessionId());
  if (!u) fail('Please log in');
  if (u.blocked) fail('This account has been blocked. Contact support.');
  return u;
}
function admin() { const u = me(); if (u.role !== 'admin') fail('Admin access required'); return u; }

const workoutsOf = () => read(K.w(me().id), []);
const saveWorkouts = (l) => write(K.w(me().id), l);
function cleanWorkout(b, partial) {
  const out = { ...b };
  if (!partial || 'name' in b) { if (!String(b.name || '').trim()) fail('Please give the workout a name'); out.name = b.name.trim(); }
  if (!partial || 'date' in b) { if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) fail('Please choose a valid date'); }
  if (!partial || 'exercises' in b) {
    const ex = (b.exercises || []).filter((e) => String(e?.name || '').trim());
    if (!ex.length) fail('Add at least one exercise');
    out.exercises = ex.map((e) => ({ name: e.name.trim(), sets: +e.sets || 0, reps: +e.reps || 0, weight: +e.weight || 0, notes: e.notes || '' }));
  }
  return out;
}

const col = (name) => read(`ft_${name}_${me().id}`, []);
const setCol = (name, l) => write(`ft_${name}_${me().id}`, l);
const addTo = (name, item) => { const x = { ...item, id: uid() }; setCol(name, [...col(name), x]); return x; };
const patchIn = (name, id, patch) => { const l = col(name); if (!l.some((x) => x.id === id)) fail('Not found'); const n = { ...l.find((x) => x.id === id), ...patch }; setCol(name, l.map((x) => (x.id === id ? n : x))); return n; };
const delFrom = (name, id) => { setCol(name, col(name).filter((x) => x.id !== id)); return { ok: true }; };
const num = (v) => (v === '' || v == null ? '' : +v);
function cleanProgress(p) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) fail('Please choose a valid date');
  const o = { date: p.date }; ['weight', 'bodyFat', 'chest', 'waist', 'arms', 'runTime5k', 'benchMax'].forEach((k) => { o[k] = num(p[k]); });
  if (!['weight', 'bodyFat', 'chest', 'waist', 'arms', 'runTime5k', 'benchMax'].some((k) => o[k] !== '')) fail('Enter at least one measurement');
  return o;
}
function cleanReminder(r) {
  if (!String(r.title || '').trim()) fail('Please give the reminder a title');
  if (!r.days?.length) fail('Pick at least one day');
  return { title: r.title.trim(), type: r.type, time: r.time, days: r.days, enabled: r.enabled !== false };
}
const mealsOf = () => read(`ft_meals_${me().id}`, []);
const saveMeals = (l) => write(`ft_meals_${me().id}`, l);
function cleanMeal(m) {
  const items = (m.items || []).filter((i) => String(i?.food || '').trim());
  if (!items.length) fail('Add at least one food item');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.date || '')) fail('Please choose a valid date');
  return { date: m.date, mealType: m.mealType, items: items.map((i) => ({ ...i, food: i.food.trim(), qty: +i.qty || 0, calories: +i.calories || 0, protein: +i.protein || 0, carbs: +i.carbs || 0, fat: +i.fat || 0 })) };
}

const local = {
  /* ---- auth ---- */
  async register(p) {
    const name = (p.name || '').trim(); const username = (p.username || '').trim(); const email = (p.email || '').trim().toLowerCase();
    if (!name) fail('Name is required');
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(username)) fail('Username must be 3-20 characters: letters, numbers, _ or .');
    if (!validateEmail(email)) fail('Enter a valid email');
    if (!p.password || p.password.length < 8) fail('Password must be at least 8 characters');
    const list = users();
    if (list.some((u) => u.username.toLowerCase() === username.toLowerCase())) fail('Username is already taken');
    if (list.some((u) => u.email === email)) fail('Email is already registered');
    const u = { id: uid(), name, username, email, password: demoHash(p.password), role: 'user', joined: iso(), lastLogin: iso(), ...blank, avatar: p.avatar || '' };
    saveUsers([...list, u]); write(K.session, u.id);
    return { user: strip(u) };
  },
  async login(identifier, password) {
    const id = (identifier || '').trim().toLowerCase();
    const list = users();
    const u = list.find((x) => x.username.toLowerCase() === id || x.email === id);
    if (!u || u.password !== demoHash(password || '')) fail('Invalid username or password');
    if (u.blocked) fail('This account has been blocked. Contact support.');
    u.lastLogin = iso(); saveUsers(list); write(K.session, u.id);
    return { user: strip(u) };
  },
  async logout() { localStorage.removeItem(K.session); return { ok: true }; },
  async me() { return { user: strip(me()) }; },

  /* ---- profile ---- */
  async updateProfile(patch) {
    const cur = me(); const list = users();
    const next = { ...cur };
    if ('name' in patch) { if (!String(patch.name).trim()) fail('Name is required'); next.name = patch.name.trim(); }
    if ('email' in patch) {
      const email = String(patch.email).trim().toLowerCase();
      if (!validateEmail(email)) fail('Enter a valid email');
      if (list.some((u) => u.id !== cur.id && u.email === email)) fail('Email is already registered');
      next.email = email;
    }
    ['bio', 'location', 'gender', 'age', 'height', 'avatar'].forEach((k) => { if (k in patch) next[k] = patch[k]; });
    saveUsers(list.map((u) => (u.id === cur.id ? next : u)));
    return { user: strip(next) };
  },
  async changePassword(current, next) {
    const cur = me();
    if (cur.password !== demoHash(current || '')) fail('Current password is incorrect');
    if (!next || next.length < 8) fail('New password must be at least 8 characters');
    saveUsers(users().map((u) => (u.id === cur.id ? { ...u, password: demoHash(next) } : u)));
    return { ok: true };
  },
  async deleteAccount() {
    const cur = me();
    if (cur.role === 'admin' && users().filter((u) => u.role === 'admin').length <= 1) fail('You are the only admin and cannot delete your account');
    saveUsers(users().filter((u) => u.id !== cur.id)); localStorage.removeItem(K.w(cur.id)); localStorage.removeItem(K.session);
    return { ok: true };
  },

  /* ---- contact ---- */
  async contact(p) {
    if (!String(p.name || '').trim()) fail('Please enter your name');
    if (!validateEmail(p.email || '')) fail('Please enter a valid email');
    if (String(p.message || '').trim().length < 10) fail('Message should be at least 10 characters');
    const m = { id: uid(), name: p.name.trim(), email: p.email.trim().toLowerCase(), subject: p.subject || 'General question', message: p.message.trim(), status: 'new', date: iso() };
    write(K.msgs, [m, ...read(K.msgs, [])]);
    return { ok: true };
  },

  /* ---- workouts ---- */
  async listWorkouts() { return [...workoutsOf()].sort((a, b) => b.date.localeCompare(a.date)); },
  async createWorkout(w) { const x = { ...cleanWorkout(w, false), id: uid(), createdAt: iso() }; saveWorkouts([x, ...workoutsOf()]); return x; },
  async updateWorkout(id, patch) {
    const list = workoutsOf(); const cur = list.find((x) => x.id === id); if (!cur) fail('Workout not found');
    const next = { ...cur, ...cleanWorkout(patch, true) }; saveWorkouts(list.map((x) => (x.id === id ? next : x))); return next;
  },
  async deleteWorkout(id) { saveWorkouts(workoutsOf().filter((x) => x.id !== id)); return { ok: true }; },
  async deleteAllWorkouts() { saveWorkouts([]); return { ok: true }; },
  async bulkWorkouts(items) { const made = items.map((w) => ({ ...cleanWorkout(w, false), id: uid(), createdAt: iso() })); saveWorkouts([...made, ...workoutsOf()]); return made; },

  /* ---- meals ---- */
  async listMeals() { return [...mealsOf()].sort((a, b) => b.date.localeCompare(a.date)); },
  async createMeal(m) { const x = { ...cleanMeal(m), id: uid() }; saveMeals([...mealsOf(), x]); return x; },
  async updateMeal(id, patch) {
    const list = mealsOf(); const cur = list.find((x) => x.id === id); if (!cur) fail('Meal not found');
    const next = { ...cur, ...cleanMeal({ ...cur, ...patch }) }; saveMeals(list.map((x) => (x.id === id ? next : x))); return next;
  },
  async deleteMeal(id) { saveMeals(mealsOf().filter((x) => x.id !== id)); return { ok: true }; },
  async deleteAllMeals() { saveMeals([]); return { ok: true }; },
  async bulkMeals(items) { const made = items.map((m) => ({ ...cleanMeal(m), id: uid() })); saveMeals([...mealsOf(), ...made]); return made; },
  async getNutritionGoals() { return read(`ft_ngoals_${me().id}`, {}); },
  async saveNutritionGoals(g) { write(`ft_ngoals_${me().id}`, g); return g; },

  /* ---- progress / reminders / notifications / tickets / settings / people ---- */
  async bootstrap() {
    const u = me(); const f = read(K.follows, []);
    return {
      progress: [...col('progress')].sort((a, b) => b.date.localeCompare(a.date)), reminders: col('reminders'),
      notifications: [...col('notifications')].sort((a, b) => b.date.localeCompare(a.date)),
      tickets: read(K.tickets, []).filter((t) => t.userId === u.id).reverse(),
      following: f.filter((x) => x.user === u.id).map((x) => x.following), followers: f.filter((x) => x.following === u.id).length,
      settings: read(`ft_settings_${u.id}`, null), goals: read(`ft_goals_${u.id}`, {}), nutritionGoals: read(`ft_ngoals_${u.id}`, {}),
    };
  },
  async createProgress(p) { return addTo('progress', { ...cleanProgress(p) }); },
  async updateProgress(id, p) { return patchIn('progress', id, cleanProgress(p)); },
  async deleteProgress(id) { return delFrom('progress', id); },
  async deleteAllProgress() { setCol('progress', []); return { ok: true }; },
  async bulkProgress(items) { return items.map((p) => addTo('progress', cleanProgress(p))); },
  async createReminder(r) { return addTo('reminders', cleanReminder(r)); },
  async updateReminder(id, r) { return patchIn('reminders', id, r); },
  async deleteReminder(id) { return delFrom('reminders', id); },
  async createNotification(n) { return addTo('notifications', { type: n.type || 'system', text: n.text, read: false, date: iso() }); },
  async setNotificationRead(id, read) { patchIn('notifications', id, { read }); return { ok: true }; },
  async markAllNotificationsRead() { setCol('notifications', col('notifications').map((n) => ({ ...n, read: true }))); return { ok: true }; },
  async deleteNotification(id) { return delFrom('notifications', id); },
  async createTicket(t) {
    const u = me();
    if (!String(t.subject || '').trim()) fail('Please add a subject');
    if (String(t.message || '').trim().length < 10) fail('Message should be at least 10 characters');
    const x = { id: uid(), userId: u.id, kind: t.kind, subject: t.subject.trim(), message: t.message.trim(), priority: t.priority || 'Normal', rating: t.rating || 0, status: 'Open', reply: '', date: localISO(new Date()) };
    write(K.tickets, [...read(K.tickets, []), x]); return x;
  },
  async saveSettings({ settings, goals }) {
    const u = me();
    if (settings) write(`ft_settings_${u.id}`, settings);
    if (goals) write(`ft_goals_${u.id}`, { ...read(`ft_goals_${u.id}`, {}), ...goals });
    return { settings, goals };
  },
  async searchPeople(q = '') {
    const u = me(); const s = q.trim().toLowerCase(); const f = read(K.follows, []);
    return users().filter((x) => x.id !== u.id && !x.blocked && (!s || [x.name, x.username, x.bio, x.location].join(' ').toLowerCase().includes(s)))
      .map((x) => ({ id: x.id, name: x.name, username: x.username, bio: x.bio, location: x.location, avatar: x.avatar, followers: f.filter((y) => y.following === x.id).length, following: f.some((y) => y.user === u.id && y.following === x.id) }));
  },
  async toggleFollow(id) {
    const u = me(); const f = read(K.follows, []);
    if (f.some((x) => x.user === u.id && x.following === id)) { write(K.follows, f.filter((x) => !(x.user === u.id && x.following === id))); return false; }
    write(K.follows, [...f, { user: u.id, following: id }]);
    const key = `ft_notifications_${id}`; write(key, [{ id: uid(), type: 'follower', text: `${u.name} started following you.`, read: false, date: iso() }, ...read(key, [])]);
    return true;
  },
  async adminTickets(status) {
    admin(); const us = users();
    return { tickets: [...read(K.tickets, [])].reverse().filter((t) => !status || t.status === status).map((t) => ({ ...t, user: (({ id, name, username, email }) => ({ id, name, username, email }))(us.find((x) => x.id === t.userId) || { id: '', name: 'Deleted user', username: '', email: '' }) })) };
  },
  async adminUpdateTicket(id, patch) { admin(); write(K.tickets, read(K.tickets, []).map((t) => (t.id === id ? { ...t, ...patch } : t))); return { ok: true }; },
  async adminDeleteTicket(id) { admin(); write(K.tickets, read(K.tickets, []).filter((t) => t.id !== id)); return { ok: true }; },

  /* ---- admin ---- */
  async adminStats() {
    admin();
    const list = users(); const week = Date.now() - 7 * 864e5;
    const signups = [...Array(14)].map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (13 - i)); const key = localISO(d);
      return { date: key, count: list.filter((u) => localISO(new Date(u.joined)) === key).length };
    });
    const blocked = list.filter((u) => u.blocked).length;
    return {
      total: list.length, blocked, admins: list.filter((u) => u.role === 'admin').length, active: list.length - blocked,
      newThisWeek: list.filter((u) => new Date(u.joined) >= week).length,
      activeWeek: list.filter((u) => u.lastLogin && new Date(u.lastLogin) >= week).length,
      newMessages: read(K.msgs, []).filter((m) => m.status === 'new').length, signups,
      openTickets: read(K.tickets, []).filter((t) => t.status !== 'Resolved').length,
      workouts: list.reduce((n, u) => n + read(K.w(u.id), []).length, 0), meals: list.reduce((n, u) => n + read(`ft_meals_${u.id}`, []).length, 0), progressEntries: list.reduce((n, u) => n + read(`ft_progress_${u.id}`, []).length, 0),
      recent: [...list].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 6).map(strip),
    };
  },
  async adminUsers({ search = '', role = '', status = '', page = 1, limit = 10 } = {}) {
    admin();
    const s = String(search).toLowerCase();
    let l = users().filter((u) => (!s || [u.name, u.username, u.email].join(' ').toLowerCase().includes(s)) && (!role || u.role === role) && (!status || (status === 'blocked' ? u.blocked : !u.blocked)));
    l = l.sort((a, b) => b.joined.localeCompare(a.joined));
    const pages = Math.max(1, Math.ceil(l.length / limit));
    return { users: l.slice((page - 1) * limit, page * limit).map(strip), total: l.length, page, pages };
  },
  async adminUpdateUser(id, patch) {
    const a = admin(); const list = users(); const u = list.find((x) => x.id === id); if (!u) fail('User not found');
    if ('blocked' in patch) { if (id === a.id) fail('You cannot block yourself'); u.blocked = !!patch.blocked; }
    if ('role' in patch) { if (id === a.id && patch.role !== 'admin') fail('You cannot remove your own admin role'); u.role = patch.role; }
    saveUsers(list); return { user: strip(u) };
  },
  async adminDeleteUser(id) {
    const a = admin(); if (id === a.id) fail('You cannot delete your own account here');
    saveUsers(users().filter((u) => u.id !== id)); localStorage.removeItem(K.w(id)); return { ok: true };
  },
  async adminMessages(status) { admin(); return { messages: read(K.msgs, []).filter((m) => !status || m.status === status) }; },
  async adminUpdateMessage(id, status) { admin(); write(K.msgs, read(K.msgs, []).map((m) => (m.id === id ? { ...m, status } : m))); return { ok: true }; },
  async adminDeleteMessage(id) { admin(); write(K.msgs, read(K.msgs, []).filter((m) => m.id !== id)); return { ok: true }; },
};

export const api = useRemote ? remote : local;
