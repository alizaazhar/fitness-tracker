import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2, FiCopy, FiCheckCircle, FiSearch, FiTag, FiX } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import { CATEGORIES } from '../../data/seed';
import { fmtDate, todayISO, showWeight, toKg, fromKg, workoutVolume } from '../../utils/helpers';

const emptyEx = () => ({ name: '', sets: 3, reps: 10, weight: '', notes: '' });
const emptyWorkout = () => ({ name: '', category: 'Strength', tags: [], date: todayISO(), duration: 45, completed: false, notes: '', exercises: [emptyEx()] });

export default function Workouts() {
  const { data, workouts, completeWorkout, settings, toast, workoutsStatus, workoutsError, loadWorkouts } = useApp();
  const units = settings.units;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [tag, setTag] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('newest');
  const [modal, setModal] = useState(null); // workout being edited or null
  const [confirm, setConfirm] = useState(null);

  const allTags = useMemo(() => [...new Set(data.workouts.flatMap((w) => w.tags))].sort(), [data.workouts]);

  const list = useMemo(() => {
    let l = data.workouts.filter((w) =>
      (cat === 'All' || w.category === cat) &&
      (!tag || w.tags.includes(tag)) &&
      (status === 'all' || (status === 'done' ? w.completed : !w.completed)) &&
      (!q || [w.name, w.notes, ...w.tags, ...w.exercises.map((e) => e.name)].join(' ').toLowerCase().includes(q.toLowerCase()))
    );
    const sorters = {
      newest: (a, b) => b.date.localeCompare(a.date),
      oldest: (a, b) => a.date.localeCompare(b.date),
      name: (a, b) => a.name.localeCompare(b.name),
      volume: (a, b) => workoutVolume(b) - workoutVolume(a),
    };
    return l.sort(sorters[sort]);
  }, [data.workouts, q, cat, tag, status, sort]);

  // Returns an error message (shown inside the form) or null on success
  const save = async (w) => {
    const { id, ...fields } = w;
    const body = { ...fields, exercises: w.exercises.filter((e) => e.name.trim()).map((e) => ({ ...e, weight: toKg(e.weight, units) })) };
    try {
      if (id) { await workouts.update(id, body); toast('Workout updated'); }
      else { await workouts.add(body); toast('Workout created'); }
      setModal(null);
      return null;
    } catch (e) { return e.message; }
  };

  const openEdit = (w) => setModal({ ...w, tags: [...w.tags], exercises: w.exercises.map((e) => ({ ...e, weight: fromKg(e.weight, units) })) });
  const duplicate = async (w) => {
    const { id, createdAt, updatedAt, ...rest } = w;
    try { await workouts.add({ ...rest, name: `${w.name} (copy)`, date: todayISO(), completed: false }); toast('Workout duplicated'); } catch (e) { toast(e.message); }
  };

  return (
    <>
      <div className="page-head row between">
        <div><h1>Workouts</h1><p className="muted">Create, organise and track your training routines.</p></div>
        <button className="btn btn-primary" onClick={() => setModal(emptyWorkout())}><FiPlus /> New workout</button>
      </div>

      <div className="card" style={{ marginBottom: 20, display: 'grid', gap: 14 }}>
        <div className="row">
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <FiSearch style={{ position: 'absolute', left: 14, top: '50%', translate: '0 -50%', color: 'var(--muted)' }} />
            <input className="input" style={{ paddingLeft: 40 }} placeholder="Search by name, exercise, tag…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search workouts" />
          </div>
          <select className="input" style={{ width: 'auto' }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            <option value="all">All statuses</option><option value="done">Completed</option><option value="planned">Planned</option>
          </select>
          <select className="input" style={{ width: 'auto' }} value={tag} onChange={(e) => setTag(e.target.value)} aria-label="Tag">
            <option value="">All tags</option>{allTags.map((t) => <option key={t} value={t}>#{t}</option>)}
          </select>
          <select className="input" style={{ width: 'auto' }} value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="newest">Newest first</option><option value="oldest">Oldest first</option><option value="name">Name A–Z</option><option value="volume">Highest volume</option>
          </select>
        </div>
        <div className="chips">
          {['All', ...CATEGORIES].map((c) => <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
        </div>
      </div>

      <p className="muted" style={{ marginBottom: 12, fontSize: '.88rem' }}>{list.length} workout{list.length !== 1 && 's'}</p>

      {workoutsStatus === 'loading' && data.workouts.length === 0 && <div className="card empty">Loading your workouts…</div>}
      {workoutsStatus === 'error' && (
        <div className="card row between" style={{ marginBottom: 16, borderColor: 'var(--danger)' }}>
          <span className="error">{workoutsError || 'Could not load workouts.'}</span>
          <button className="btn btn-ghost btn-sm" onClick={loadWorkouts}>Try again</button>
        </div>
      )}
      {workoutsStatus === 'ready' && list.length === 0 && (
        <div className="card empty">{data.workouts.length === 0 ? 'No workouts yet. Click "New workout" to add your first one.' : 'No workouts match your filters.'}</div>
      )}
      {list.length > 0 && (
        <div className="grid grid-2">
          <AnimatePresence>
            {list.map((w) => (
              <motion.div key={w.id} layout className="card" initial={{ opacity: 0, rotateY: -20 }} animate={{ opacity: 1, rotateY: 0 }} exit={{ opacity: 0, rotateY: 20, scale: 0.9 }} style={{ transformPerspective: 1000 }}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <h3>{w.name}</h3>
                    <div className="muted" style={{ fontSize: '.85rem' }}>{fmtDate(w.date)} · {w.duration} min</div>
                  </div>
                  <span className={`badge ${w.completed ? 'accent' : 'blue'}`}>{w.completed ? 'Completed' : 'Planned'}</span>
                </div>
                <div className="chips" style={{ margin: '12px 0' }}>
                  <span className="badge accent">{w.category}</span>
                  {w.tags.map((t) => <button key={t} className="badge" onClick={() => setTag(t)}>#{t}</button>)}
                </div>
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>Exercise</th><th>Sets</th><th>Reps</th><th>Weight</th></tr></thead>
                    <tbody>
                      {w.exercises.map((e, i) => (
                        <tr key={i} title={e.notes}><td>{e.name}</td><td>{e.sets}</td><td>{e.reps}</td><td>{e.weight ? showWeight(e.weight, units) : 'BW'}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {w.notes && <p className="muted" style={{ fontSize: '.88rem', marginTop: 10 }}>📝 {w.notes}</p>}
                <div className="row" style={{ marginTop: 16 }}>
                  {!w.completed && <button className="btn btn-primary btn-sm" onClick={() => completeWorkout(w)}><FiCheckCircle /> Complete</button>}
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(w)}><FiEdit2 /> Edit</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => duplicate(w)}><FiCopy /> Duplicate</button>
                  <button className="btn btn-danger btn-sm" onClick={() => setConfirm(w)}><FiTrash2 /> Delete</button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit workout' : 'New workout'}>
        {modal && <WorkoutForm initial={modal} units={units} onSave={save} onCancel={() => setModal(null)} />}
      </Modal>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete workout?">
        <p className="muted">"{confirm?.name}" will be permanently removed.</p>
        <div className="row" style={{ marginTop: 20, justifyContent: 'flex-end' }}>
          <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={async () => { try { await workouts.remove(confirm.id); toast('Workout deleted'); } catch (e) { toast(e.message); } setConfirm(null); }}>Delete</button>
        </div>
      </Modal>
    </>
  );
}

function WorkoutForm({ initial, units, onSave, onCancel }) {
  const [w, setW] = useState(initial);
  const [tagInput, setTagInput] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const setEx = (i, k, v) => setW({ ...w, exercises: w.exercises.map((e, j) => (j === i ? { ...e, [k]: v } : e)) });

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (t && !w.tags.includes(t)) setW({ ...w, tags: [...w.tags, t] });
    setTagInput('');
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!w.name.trim()) return setErr('Please give the workout a name');
    if (!w.exercises.some((x) => x.name.trim())) return setErr('Add at least one exercise');
    setSaving(true);
    const problem = await onSave({ ...w, duration: +w.duration });
    if (problem) { setErr(problem); setSaving(false); }
  };

  return (
    <form className="form" onSubmit={submit}>
      {err && <p className="error">{err}</p>}
      <div className="field"><label htmlFor="w-name">Workout name</label><input id="w-name" className="input" value={w.name} onChange={(e) => setW({ ...w, name: e.target.value })} placeholder="e.g. Push Day" /></div>
      <div className="form-row">
        <div className="field"><label htmlFor="w-cat">Category</label><select id="w-cat" className="input" value={w.category} onChange={(e) => setW({ ...w, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div className="field"><label htmlFor="w-date">Date</label><input id="w-date" type="date" className="input" value={w.date} onChange={(e) => setW({ ...w, date: e.target.value })} /></div>
        <div className="field"><label htmlFor="w-dur">Duration (min)</label><input id="w-dur" type="number" min="1" className="input" value={w.duration} onChange={(e) => setW({ ...w, duration: e.target.value })} /></div>
      </div>
      <div className="field">
        <label htmlFor="w-tag">Tags</label>
        <div className="row">
          <input id="w-tag" className="input" style={{ flex: 1 }} value={tagInput} placeholder="Add a tag and press Enter" onChange={(e) => setTagInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
          <button type="button" className="btn btn-ghost btn-sm" onClick={addTag}><FiTag /> Add</button>
        </div>
        <div className="chips">{w.tags.map((t) => <span key={t} className="badge accent">#{t} <button type="button" aria-label={`Remove ${t}`} style={{ background: 'none', border: 0, color: 'inherit' }} onClick={() => setW({ ...w, tags: w.tags.filter((x) => x !== t) })}><FiX /></button></span>)}</div>
      </div>

      <div>
        <div className="row between" style={{ marginBottom: 8 }}><label className="muted" style={{ fontWeight: 600, fontSize: '.85rem' }}>Exercises</label>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setW({ ...w, exercises: [...w.exercises, emptyEx()] })}><FiPlus /> Add exercise</button></div>
        <div style={{ display: 'grid', gap: 10 }}>
          {w.exercises.map((ex, i) => (
            <div key={i} className="card" style={{ padding: 14, boxShadow: 'none', background: 'var(--surface-2)' }}>
              <div className="row" style={{ marginBottom: 8 }}>
                <input className="input" style={{ flex: 1 }} placeholder="Exercise name" value={ex.name} onChange={(e) => setEx(i, 'name', e.target.value)} aria-label="Exercise name" />
                {w.exercises.length > 1 && <button type="button" className="icon-btn" aria-label="Remove exercise" onClick={() => setW({ ...w, exercises: w.exercises.filter((_, j) => j !== i) })}><FiTrash2 /></button>}
              </div>
              <div className="form-row">
                <input className="input" type="number" min="0" placeholder="Sets" value={ex.sets} onChange={(e) => setEx(i, 'sets', +e.target.value)} aria-label="Sets" />
                <input className="input" type="number" min="0" placeholder="Reps" value={ex.reps} onChange={(e) => setEx(i, 'reps', +e.target.value)} aria-label="Reps" />
                <input className="input" type="number" min="0" step="0.5" placeholder={`Weight (${units === 'imperial' ? 'lb' : 'kg'})`} value={ex.weight} onChange={(e) => setEx(i, 'weight', e.target.value === '' ? '' : +e.target.value)} aria-label="Weight" />
              </div>
              <input className="input" style={{ marginTop: 8 }} placeholder="Notes (optional)" value={ex.notes} onChange={(e) => setEx(i, 'notes', e.target.value)} aria-label="Exercise notes" />
            </div>
          ))}
        </div>
      </div>
      <div className="field"><label htmlFor="w-notes">Workout notes</label><textarea id="w-notes" className="input" value={w.notes} onChange={(e) => setW({ ...w, notes: e.target.value })} /></div>
      <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={w.completed} onChange={(e) => setW({ ...w, completed: e.target.checked })} /> Mark as completed</label>
      <div className="row" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save workout'}</button>
      </div>
    </form>
  );
}
