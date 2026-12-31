export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* Local-date ISO string (YYYY-MM-DD). toISOString() would use UTC and shift the day in many timezones. */
export const localISO = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const todayISO = () => localISO(new Date());

export const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return localISO(d);
};

export const shiftDate = (iso, n) => {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return localISO(d);
};

export const fmtDate = (iso) =>
  new Date(iso + (iso.length === 10 ? 'T00:00:00' : '')).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export const shortDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

/* All weights are stored in kg and lengths in cm; convert only for display/input. */
export const KG_TO_LB = 2.20462;
export const CM_TO_IN = 0.393701;

export const showWeight = (kg, units) =>
  kg == null || kg === '' ? '-' : units === 'imperial' ? `${(kg * KG_TO_LB).toFixed(1)} lb` : `${(+kg).toFixed(1)} kg`;
export const showLength = (cm, units) =>
  cm == null || cm === '' ? '-' : units === 'imperial' ? `${(cm * CM_TO_IN).toFixed(1)} in` : `${(+cm).toFixed(1)} cm`;
export const toKg = (v, units) => (v === '' ? '' : units === 'imperial' ? +(v / KG_TO_LB).toFixed(2) : +v);
export const toCm = (v, units) => (v === '' ? '' : units === 'imperial' ? +(v / CM_TO_IN).toFixed(2) : +v);
export const fromKg = (kg, units) => (kg === '' || kg == null ? '' : units === 'imperial' ? +(kg * KG_TO_LB).toFixed(1) : kg);
export const fromCm = (cm, units) => (cm === '' || cm == null ? '' : units === 'imperial' ? +(cm * CM_TO_IN).toFixed(1) : cm);

export const mealTotals = (meal) =>
  meal.items.reduce(
    (t, i) => ({
      calories: t.calories + (+i.calories || 0),
      protein: t.protein + (+i.protein || 0),
      carbs: t.carbs + (+i.carbs || 0),
      fat: t.fat + (+i.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

export const workoutVolume = (w) =>
  w.exercises.reduce((v, e) => v + (+e.sets || 0) * (+e.reps || 0) * (+e.weight || 0), 0);

/* Simple, non-cryptographic hash for the demo-only localStorage auth.
   The real backend must hash passwords with bcrypt. */
export const demoHash = (str) => {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (h * 33) ^ str.charCodeAt(i);
  return (h >>> 0).toString(16);
};

export const validateEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
