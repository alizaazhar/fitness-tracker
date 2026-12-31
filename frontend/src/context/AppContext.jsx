import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { seedData, DEFAULT_SETTINGS, DEFAULT_GOALS } from '../data/seed';
import { uid, daysAgo } from '../utils/helpers';
import { api } from '../utils/api';

/*
  AppContext = single source of truth for the frontend.
  Accounts (register / login / profile / password / delete) now use the Express + MongoDB backend.
  Everything (workouts, meals, progress, reminders, notifications, support tickets, follows, settings, goals)
  is stored in MongoDB through the API. Nothing is kept in localStorage except the guest theme.
*/

const AppContext = createContext(null);

const read = (k, fallback) => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
};
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore the session from the httpOnly cookie
  useEffect(() => {
    let alive = true;
    api.me().then((r) => alive && setUser(r.user)).catch(() => {}).finally(() => alive && setAuthLoading(false));
    return () => { alive = false; };
  }, []);

  const EMPTY = { workouts: [], meals: [], progress: [], reminders: [], notifications: [], tickets: [], following: [], followers: 0, goals: DEFAULT_GOALS };
  const [data, setData] = useState(null);
  const [settings, _setSettings] = useState(() => read('fp_settings_guest', DEFAULT_SETTINGS));
  const [toasts, setToasts] = useState([]);
  const [workoutsStatus, setWorkoutsStatus] = useState('idle'); // idle | loading | ready | error
  const [workoutsError, setWorkoutsError] = useState('');
  const [mealsStatus, setMealsStatus] = useState('idle');
  const [mealsError, setMealsError] = useState('');
  const [coreStatus, setCoreStatus] = useState('idle');
  const [coreError, setCoreError] = useState('');

  const toast = useCallback((text) => {
    const id = uid();
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  /* ---------- Settings: kept in state, saved to MongoDB (debounced) ---------- */
  const settingsRef = useRef(settings);
  const syncReady = useRef(false);
  const saveTimer = useRef(null);
  const setSettings = useCallback((upd) => {
    const next = typeof upd === 'function' ? upd(settingsRef.current) : upd;
    settingsRef.current = next;
    _setSettings(next);
    if (!syncReady.current) { write('fp_settings_guest', next); return; }
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { api.saveSettings({ settings: next }).catch((e) => toast(`Could not save settings: ${e.message}`)); }, 500);
  }, [toast]);
  useEffect(() => { document.documentElement.dataset.theme = settings.theme; }, [settings.theme]);

  // Reset when the user changes
  useEffect(() => {
    syncReady.current = false;
    if (!user) { setData(null); setCoreStatus('idle'); const g = read('fp_settings_guest', DEFAULT_SETTINGS); settingsRef.current = g; _setSettings(g); return; }
    setData(EMPTY);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /* ---------- Loaders ---------- */
  const loadCore = useCallback(async () => {
    setCoreStatus('loading');
    try {
      const r = await api.bootstrap();
      const s = r.settings ? { ...DEFAULT_SETTINGS, ...r.settings, notifications: { ...DEFAULT_SETTINGS.notifications, ...r.settings.notifications }, privacy: { ...DEFAULT_SETTINGS.privacy, ...r.settings.privacy } } : DEFAULT_SETTINGS;
      settingsRef.current = s; _setSettings(s); syncReady.current = true;
      setData((d) => (d ? { ...d, progress: r.progress, reminders: r.reminders, notifications: r.notifications, tickets: r.tickets, following: r.following, followers: r.followers,
        goals: { ...d.goals, ...r.goals, ...(r.nutritionGoals?.calories ? r.nutritionGoals : {}) } } : d));
      setCoreStatus('ready'); setCoreError('');
    } catch (e) { setCoreStatus('error'); setCoreError(e.message); }
  }, []);
  useEffect(() => { if (user) loadCore(); }, [user, loadCore]);

  const loadWorkouts = useCallback(async () => {
    setWorkoutsStatus('loading');
    try {
      const list = await api.listWorkouts();
      setData((d) => (d ? { ...d, workouts: list } : d));
      setWorkoutsStatus('ready'); setWorkoutsError('');
    } catch (e) { setWorkoutsStatus('error'); setWorkoutsError(e.message); }
  }, []);
  useEffect(() => { if (user) loadWorkouts(); else setWorkoutsStatus('idle'); }, [user, loadWorkouts]);

  const loadMeals = useCallback(async () => {
    setMealsStatus('loading');
    try {
      const [list, g] = await Promise.all([api.listMeals(), api.getNutritionGoals()]);
      setData((d) => (d ? { ...d, meals: list, goals: { ...d.goals, ...(g && g.calories ? g : {}) } } : d));
      setMealsStatus('ready'); setMealsError('');
    } catch (e) { setMealsStatus('error'); setMealsError(e.message); }
  }, []);
  useEffect(() => { if (user) loadMeals(); else setMealsStatus('idle'); }, [user, loadMeals]);

  /* ---------- Auth ---------- */
  const register = async (payload) => { const { user: u } = await api.register(payload); setUser(u); return u; };
  const login = async (identifier, password) => { const { user: u } = await api.login(identifier, password); setUser(u); return u; };
  const logout = async () => { try { await api.logout(); } catch { /* cookie will expire anyway */ } setUser(null); };
  const updateProfile = async (patch) => { const { user: u } = await api.updateProfile(patch); setUser(u); return u; };
  const changePassword = (current, next) => api.changePassword(current, next);
  const deleteAccount = async () => { await api.deleteAccount(); setUser(null); };

  /* ---------- Generic "save to MongoDB first, then update the screen" collections ---------- */
  const collection = (key, fns, { prepend = true } = {}) => ({
    add: async (item) => {
      const it = await fns.create(item);
      setData((d) => ({ ...d, [key]: prepend ? [it, ...d[key]] : [...d[key], it] }));
      return it;
    },
    update: async (id, patch) => {
      const it = await fns.update(id, patch);
      setData((d) => ({ ...d, [key]: d[key].map((x) => (x.id === id ? it : x)) }));
      return it;
    },
    remove: async (id) => {
      await fns.remove(id);
      setData((d) => ({ ...d, [key]: d[key].filter((x) => x.id !== id) }));
    },
  });
  const workouts = collection('workouts', { create: api.createWorkout, update: api.updateWorkout, remove: api.deleteWorkout });
  const meals = collection('meals', { create: api.createMeal, update: api.updateMeal, remove: api.deleteMeal });
  const progress = collection('progress', { create: api.createProgress, update: api.updateProgress, remove: api.deleteProgress });
  const reminders = collection('reminders', { create: api.createReminder, update: api.updateReminder, remove: api.deleteReminder }, { prepend: false });
  const tickets = { add: collection('tickets', { create: api.createTicket }).add };

  const saveNutritionGoals = async (g) => {
    const saved = await api.saveNutritionGoals(g);
    setData((d) => ({ ...d, goals: { ...d.goals, ...saved } }));
  };
  // workoutsPerWeek + targetWeight
  const setGoals = async (goals) => {
    await api.saveSettings({ goals });
    setData((d) => ({ ...d, goals: { ...d.goals, ...goals } }));
  };

  /* ---------- Notifications ---------- */
  const notify = useCallback((type, text) => {
    api.createNotification({ type, text }).then((n) => setData((d) => (d ? { ...d, notifications: [n, ...d.notifications] } : d))).catch(() => {});
  }, []);
  const mutateNotifs = async (optimistic, call) => {
    let prev;
    setData((d) => { prev = d.notifications; return { ...d, notifications: optimistic(d.notifications) }; });
    try { await call(); } catch (e) { setData((d) => ({ ...d, notifications: prev })); toast(e.message); }
  };
  const markAllRead = () => mutateNotifs((l) => l.map((n) => ({ ...n, read: true })), () => api.markAllNotificationsRead());
  const toggleRead = (id) => {
    const n = data.notifications.find((x) => x.id === id);
    return mutateNotifs((l) => l.map((x) => (x.id === id ? { ...x, read: !x.read } : x)), () => api.setNotificationRead(id, !n.read));
  };
  const clearNotification = (id) => mutateNotifs((l) => l.filter((x) => x.id !== id), () => api.deleteNotification(id));

  const toggleFollow = async (pid) => {
    const now = await api.toggleFollow(pid);
    setData((d) => ({ ...d, following: now ? [...new Set([...d.following, pid])] : d.following.filter((x) => x !== pid) }));
    return now;
  };

  const completeWorkout = async (w) => {
    try { await workouts.update(w.id, { completed: true }); } catch (e) { toast(e.message); return; }
    if (settings.notifications.workout) notify('workout', `Great job! You completed "${w.name}".`);
    const weekStart = daysAgo(6);
    const doneThisWeek = data.workouts.filter((x) => x.completed && x.date >= weekStart).length + (w.date >= weekStart ? 1 : 0);
    if (doneThisWeek === data.goals.workoutsPerWeek && settings.notifications.goal) {
      notify('goal', `Goal reached: ${doneThisWeek} workouts this week 🎯`);
      toast('Weekly goal reached! 🎯');
    } else toast('Workout marked complete 💪');
  };

  const resetData = async () => {
    const seed = seedData();
    await Promise.all([api.deleteAllWorkouts(), api.deleteAllMeals(), api.deleteAllProgress()]);
    const [w, m, p] = await Promise.all([
      api.bulkWorkouts(seed.workouts.map(({ id, ...x }) => x)),
      api.bulkMeals(seed.meals.map(({ id, ...x }) => x)),
      api.bulkProgress(seed.progress.map(({ id, ...x }) => x)),
    ]);
    setData((d) => ({ ...d, workouts: w, meals: m, progress: p }));
  };
  const clearData = async () => {
    await Promise.all([api.deleteAllWorkouts(), api.deleteAllMeals(), api.deleteAllProgress()]);
    setData((d) => ({ ...d, workouts: [], meals: [], progress: [] }));
  };

  const value = useMemo(
    () => ({
      user, authLoading, data, settings, setSettings, toasts, toast,
      workoutsStatus, workoutsError, loadWorkouts, mealsStatus, mealsError, loadMeals, coreStatus, coreError, loadCore, saveNutritionGoals,
      register, login, logout, updateProfile, changePassword, deleteAccount,
      workouts, meals, progress, reminders, tickets,
      completeWorkout, setGoals, notify, markAllRead, toggleRead, clearNotification, toggleFollow, resetData, clearData,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [user, authLoading, data, settings, toasts, workoutsStatus, workoutsError, mealsStatus, mealsError, coreStatus, coreError]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
