import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiEdit2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import { MEAL_TYPES, FOOD_LIBRARY } from '../../data/seed';
import { MACRO_COLORS } from '../../components/charts';
import { todayISO, fmtDate, mealTotals, shiftDate } from '../../utils/helpers';

const emptyItem = () => ({ food: '', qty: 1, unit: 'serving', calories: '', protein: '', carbs: '', fat: '' });


export default function Nutrition() {
  const { data, meals, saveNutritionGoals, toast, mealsStatus, mealsError, loadMeals } = useApp();
  const [date, setDate] = useState(todayISO());
  const [modal, setModal] = useState(null);
  const [goalModal, setGoalModal] = useState(false);
  const goals = data.goals;

  const dayMeals = useMemo(() => data.meals.filter((m) => m.date === date), [data.meals, date]);
  const totals = dayMeals.map(mealTotals).reduce((a, t) => ({ calories: a.calories + t.calories, protein: a.protein + t.protein, carbs: a.carbs + t.carbs, fat: a.fat + t.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

  // Returns an error message (shown inside the form) or null on success
  const save = async (m) => {
    const { id, ...fields } = m;
    const body = { ...fields, items: m.items.filter((i) => i.food.trim()).map((i) => ({ ...i, qty: +i.qty || 0, calories: +i.calories || 0, protein: +i.protein || 0, carbs: +i.carbs || 0, fat: +i.fat || 0 })) };
    try {
      if (id) { await meals.update(id, body); toast('Meal updated'); } else { await meals.add(body); toast('Meal logged'); }
      setModal(null);
      return null;
    } catch (e) { return e.message; }
  };

  const ring = (label, val, goal, color) => {
    const pct = Math.min(1, val / goal);
    const r = 34, c = 2 * Math.PI * r;
    return (
      <div key={label} style={{ textAlign: 'center' }}>
        <svg width="90" height="90" viewBox="0 0 90 90" role="img" aria-label={`${label} ${Math.round(val)} of ${goal}`}>
          <circle cx="45" cy="45" r={r} stroke="var(--surface-2)" strokeWidth="8" fill="none" />
          <motion.circle cx="45" cy="45" r={r} stroke={color} strokeWidth="8" fill="none" strokeLinecap="round" transform="rotate(-90 45 45)"
            strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }} transition={{ duration: 0.8 }} />
          <text x="45" y="50" textAnchor="middle" fill="var(--text)" fontSize="15" fontWeight="700">{Math.round(pct * 100)}%</text>
        </svg>
        <div style={{ fontWeight: 600 }}>{label}</div>
        <small className="muted">{Math.round(val)} / {goal}{label === 'Calories' ? '' : ' g'}</small>
      </div>
    );
  };

  return (
    <>
      <div className="page-head row between">
        <div><h1>Nutrition</h1><p className="muted">Log your daily food intake by meal.</p></div>
        <div className="row">
          <button className="btn btn-ghost btn-sm" onClick={() => setGoalModal(true)}>Edit goals</button>
          <button className="btn btn-primary" onClick={() => setModal({ date, mealType: 'Breakfast', items: [emptyItem()] })}><FiPlus /> Log meal</button>
        </div>
      </div>

      <div className="card row between" style={{ marginBottom: 20 }}>
        <button className="icon-btn" onClick={() => setDate(shiftDate(date, -1))} aria-label="Previous day"><FiChevronLeft /></button>
        <div className="row"><strong>{date === todayISO() ? 'Today' : fmtDate(date)}</strong><input type="date" className="input" style={{ width: 'auto' }} value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} aria-label="Pick date" /></div>
        <button className="icon-btn" onClick={() => setDate(shiftDate(date, 1))} disabled={date >= todayISO()} aria-label="Next day"><FiChevronRight /></button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row" style={{ justifyContent: 'space-around', gap: 20 }}>
          {ring('Calories', totals.calories, goals.calories, 'var(--accent)')}
          {ring('Protein', totals.protein, goals.protein, MACRO_COLORS.protein)}
          {ring('Carbs', totals.carbs, goals.carbs, MACRO_COLORS.carbs)}
          {ring('Fat', totals.fat, goals.fat, MACRO_COLORS.fat)}
        </div>
      </div>

      {mealsStatus === 'loading' && data.meals.length === 0 && <div className="card empty" style={{ marginBottom: 20 }}>Loading your meals…</div>}
      {mealsStatus === 'error' && (
        <div className="card row between" style={{ marginBottom: 20 }}>
          <span className="error">{mealsError || 'Could not load meals.'}</span>
          <button className="btn btn-ghost btn-sm" onClick={loadMeals}>Try again</button>
        </div>
      )}

      <div className="grid grid-2">
        {MEAL_TYPES.map((type) => {
          const entries = dayMeals.filter((m) => m.mealType === type);
          const kcal = entries.reduce((s, m) => s + mealTotals(m).calories, 0);
          return (
            <motion.div key={type + date} className="card" initial={{ opacity: 0, rotateX: -20 }} animate={{ opacity: 1, rotateX: 0 }} style={{ transformPerspective: 900 }}>
              <div className="row between"><h3>{type}</h3><span className="badge accent">{Math.round(kcal)} kcal</span></div>
              {entries.length === 0 && <p className="muted" style={{ padding: '14px 0' }}>Nothing logged.</p>}
              <AnimatePresence>
                {entries.map((m) => (
                  <motion.div key={m.id} exit={{ opacity: 0, height: 0 }} style={{ borderBottom: '1px solid var(--border)', padding: '10px 0' }}>
                    {m.items.map((i, k) => (
                      <div key={k} className="row between" style={{ fontSize: '.9rem', padding: '3px 0' }}>
                        <span>{i.food} <small className="muted">× {i.qty} {i.unit}</small></span>
                        <small className="muted">{Math.round(i.calories)} kcal · P{Math.round(i.protein)} C{Math.round(i.carbs)} F{Math.round(i.fat)}</small>
                      </div>
                    ))}
                    <div className="row" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setModal({ ...m, items: m.items.map((x) => ({ ...x })) })}><FiEdit2 /> Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={async () => { try { await meals.remove(m.id); toast('Entry deleted'); } catch (e) { toast(e.message); } }}><FiTrash2 /></button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <button className="btn btn-ghost btn-sm" style={{ marginTop: 12 }} onClick={() => setModal({ date, mealType: type, items: [emptyItem()] })}><FiPlus /> Add to {type.toLowerCase()}</button>
            </motion.div>
          );
        })}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit meal' : 'Log meal'}>
        {modal && <MealForm initial={modal} onSave={save} onCancel={() => setModal(null)} />}
      </Modal>

      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Daily nutrition goals">
        <GoalForm goals={goals} onSave={async (g) => { try { await saveNutritionGoals(g); setGoalModal(false); toast('Goals updated'); return null; } catch (e) { return e.message; } }} />
      </Modal>
    </>
  );
}

function MealForm({ initial, onSave, onCancel }) {
  const [m, setM] = useState(initial);
  const [err, setErr] = useState('');
  const setItem = (i, k, v) => setM({ ...m, items: m.items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) });

  const quickAdd = (name) => {
    const f = FOOD_LIBRARY.find((x) => x.food === name);
    if (!f) return;
    const blankIdx = m.items.findIndex((i) => !i.food);
    const it = { food: f.food, qty: 1, unit: f.unit, calories: f.calories, protein: f.protein, carbs: f.carbs, fat: f.fat };
    setM({ ...m, items: blankIdx >= 0 ? m.items.map((x, j) => (j === blankIdx ? it : x)) : [...m.items, it] });
  };

  const changeQty = (i, qty) => {
    const it = m.items[i];
    const base = FOOD_LIBRARY.find((x) => x.food === it.food);
    if (base) setM({ ...m, items: m.items.map((x, j) => (j === i ? { ...x, qty, calories: +(base.calories * qty).toFixed(0), protein: +(base.protein * qty).toFixed(1), carbs: +(base.carbs * qty).toFixed(1), fat: +(base.fat * qty).toFixed(1) } : x)) });
    else setItem(i, 'qty', qty);
  };

  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (!m.items.some((i) => i.food.trim())) return setErr('Add at least one food item');
    setBusy(true); setErr('');
    const msg = await onSave(m);
    setBusy(false);
    if (msg) setErr(msg);
  };

  return (
    <form className="form" onSubmit={submit}>
      {err && <p className="error">{err}</p>}
      <div className="form-row">
        <div className="field"><label htmlFor="m-type">Meal type</label><select id="m-type" className="input" value={m.mealType} onChange={(e) => setM({ ...m, mealType: e.target.value })}>{MEAL_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="field"><label htmlFor="m-date">Date</label><input id="m-date" type="date" className="input" value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} /></div>
      </div>
      <div className="field">
        <label htmlFor="m-quick">Quick add from food library</label>
        <select id="m-quick" className="input" value="" onChange={(e) => quickAdd(e.target.value)}>
          <option value="">Choose a food…</option>
          {FOOD_LIBRARY.map((f) => <option key={f.food} value={f.food}>{f.food} ({f.unit}) · {f.calories} kcal</option>)}
        </select>
      </div>
      {m.items.map((it, i) => (
        <div key={i} className="card" style={{ padding: 14, boxShadow: 'none', background: 'var(--surface-2)' }}>
          <div className="row" style={{ marginBottom: 8 }}>
            <input className="input" style={{ flex: 2 }} placeholder="Food item" value={it.food} onChange={(e) => setItem(i, 'food', e.target.value)} aria-label="Food item" />
            <input className="input" style={{ flex: 1 }} type="number" min="0" step="0.1" placeholder="Qty" value={it.qty} onChange={(e) => changeQty(i, +e.target.value)} aria-label="Quantity" />
            <input className="input" style={{ flex: 1 }} placeholder="Unit" value={it.unit} onChange={(e) => setItem(i, 'unit', e.target.value)} aria-label="Unit" />
            {m.items.length > 1 && <button type="button" className="icon-btn" onClick={() => setM({ ...m, items: m.items.filter((_, j) => j !== i) })} aria-label="Remove item"><FiTrash2 /></button>}
          </div>
          <div className="form-row">
            {['calories', 'protein', 'carbs', 'fat'].map((k) => (
              <div key={k} className="field"><label>{k === 'calories' ? 'kcal' : `${k} (g)`}</label><input className="input" type="number" min="0" value={it[k]} onChange={(e) => setItem(i, k, e.target.value)} /></div>
            ))}
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setM({ ...m, items: [...m.items, emptyItem()] })}><FiPlus /> Add another food</button>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}

function GoalForm({ goals, onSave }) {
  const [g, setG] = useState({ calories: goals.calories, protein: goals.protein, carbs: goals.carbs, fat: goals.fat });
  const [err, setErr] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    const msg = await onSave(Object.fromEntries(Object.entries(g).map(([k, v]) => [k, +v])));
    if (msg) setErr(msg);
  };
  return (
    <form className="form" onSubmit={submit}>
      {err && <p className="error">{err}</p>}
      <div className="form-row">
        {[['calories', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)']].map(([k, l]) => (
          <div key={k} className="field"><label htmlFor={`g-${k}`}>{l}</label><input id={`g-${k}`} className="input" type="number" min="0" value={g[k]} onChange={(e) => setG({ ...g, [k]: e.target.value })} /></div>
        ))}
      </div>
      <button className="btn btn-primary" type="submit">Save goals</button>
    </form>
  );
}
