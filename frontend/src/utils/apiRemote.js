/*
  API client for the Express + MongoDB backend (see /backend).
  Requests go to /api, which Vite proxies to http://localhost:5000 in development.
  The login session is an httpOnly cookie set by the server (not readable from JS).
*/
const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
    });
  } catch {
    throw new Error('Cannot reach the server. Make sure the backend is running (npm run backend from the Fitness-Tracker folder).');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

const qs = (o) => {
  const p = new URLSearchParams();
  Object.entries(o).forEach(([k, v]) => { if (v !== '' && v != null) p.set(k, v); });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  // auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (identifier, password) => request('/auth/login', { method: 'POST', body: { identifier, password } }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),

  // current user
  updateProfile: (payload) => request('/users/me', { method: 'PUT', body: payload }),
  changePassword: (current, next) => request('/users/me/password', { method: 'PUT', body: { current, next } }),
  deleteAccount: () => request('/users/me', { method: 'DELETE' }),

  // workouts (MongoDB)
  listWorkouts: async () => (await request('/workouts')).workouts,
  createWorkout: async (w) => (await request('/workouts', { method: 'POST', body: w })).workout,
  updateWorkout: async (id, patch) => (await request(`/workouts/${id}`, { method: 'PUT', body: patch })).workout,
  deleteWorkout: (id) => request(`/workouts/${id}`, { method: 'DELETE' }),
  deleteAllWorkouts: () => request('/workouts', { method: 'DELETE' }),
  bulkWorkouts: async (workouts) => (await request('/workouts/bulk', { method: 'POST', body: { workouts } })).workouts,

  // nutrition (MongoDB)
  listMeals: async () => (await request('/meals')).meals,
  createMeal: async (m) => (await request('/meals', { method: 'POST', body: m })).meal,
  updateMeal: async (id, patch) => (await request(`/meals/${id}`, { method: 'PUT', body: patch })).meal,
  deleteMeal: (id) => request(`/meals/${id}`, { method: 'DELETE' }),
  deleteAllMeals: () => request('/meals', { method: 'DELETE' }),
  bulkMeals: async (meals) => (await request('/meals/bulk', { method: 'POST', body: { meals } })).meals,
  getNutritionGoals: async () => (await request('/meals/goals')).goals,
  saveNutritionGoals: async (g) => (await request('/meals/goals', { method: 'PUT', body: g })).goals,

  // everything else the dashboard needs (progress, reminders, notifications, tickets, follows, settings, goals)
  bootstrap: () => request('/data'),
  createProgress: async (p) => (await request('/progress', { method: 'POST', body: p })).item,
  updateProgress: async (id, p) => (await request(`/progress/${id}`, { method: 'PUT', body: p })).item,
  deleteProgress: (id) => request(`/progress/${id}`, { method: 'DELETE' }),
  deleteAllProgress: () => request('/progress', { method: 'DELETE' }),
  bulkProgress: async (items) => (await request('/progress/bulk', { method: 'POST', body: { items } })).items,
  createReminder: async (r) => (await request('/reminders', { method: 'POST', body: r })).item,
  updateReminder: async (id, r) => (await request(`/reminders/${id}`, { method: 'PUT', body: r })).item,
  deleteReminder: (id) => request(`/reminders/${id}`, { method: 'DELETE' }),
  createNotification: async (n) => (await request('/notifications', { method: 'POST', body: n })).item,
  setNotificationRead: (id, read) => request(`/notifications/${id}`, { method: 'PATCH', body: { read } }),
  markAllNotificationsRead: () => request('/notifications/read-all', { method: 'POST' }),
  deleteNotification: (id) => request(`/notifications/${id}`, { method: 'DELETE' }),
  createTicket: async (t) => (await request('/tickets', { method: 'POST', body: t })).item,
  saveSettings: (payload) => request('/settings', { method: 'PUT', body: payload }),
  searchPeople: async (q) => (await request(`/people${qs({ q })}`)).people,
  toggleFollow: async (id) => (await request(`/people/${id}/follow`, { method: 'POST' })).following,
  adminTickets: (status) => request(`/admin/tickets${qs({ status })}`),
  adminUpdateTicket: (id, patch) => request(`/admin/tickets/${id}`, { method: 'PATCH', body: patch }),
  adminDeleteTicket: (id) => request(`/admin/tickets/${id}`, { method: 'DELETE' }),

  // public
  contact: (payload) => request('/contact', { method: 'POST', body: payload }),

  // admin
  adminStats: () => request('/admin/stats'),
  adminUsers: (params) => request(`/admin/users${qs(params)}`),
  adminUpdateUser: (id, patch) => request(`/admin/users/${id}`, { method: 'PATCH', body: patch }),
  adminDeleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' }),
  adminMessages: (status) => request(`/admin/messages${qs({ status })}`),
  adminUpdateMessage: (id, status) => request(`/admin/messages/${id}`, { method: 'PATCH', body: { status } }),
  adminDeleteMessage: (id) => request(`/admin/messages/${id}`, { method: 'DELETE' }),
};
