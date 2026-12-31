import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiPlus, FiTrash2, FiEdit2, FiClock, FiBellOff, FiBell } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TYPES = ['Workout', 'Meal', 'Goal', 'Water', 'Other'];

export default function Reminders() {
  const { data, reminders, settings, toast } = useApp();
  const [modal, setModal] = useState(null);
  const [perm, setPerm] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported');

  // Browser alerts: checks every 30 s while the app is open. The backend will send push/email later.
  useEffect(() => {
    if (!settings.notifications.reminders) return undefined;
    const fired = new Set();
    const tick = () => {
      const now = new Date();
      const day = DAYS[(now.getDay() + 6) % 7];
      const hhmm = now.toTimeString().slice(0, 5);
      data.reminders.filter((r) => r.enabled && r.days.includes(day) && r.time === hhmm).forEach((r) => {
        const key = r.id + hhmm;
        if (fired.has(key)) return;
        fired.add(key);
        toast(`⏰ Reminder: ${r.title}`);
        if (perm === 'granted') new Notification('Fitness Tracker reminder', { body: r.title });
      });
    };
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [data.reminders, settings.notifications.reminders, perm, toast]);

  const askPermission = async () => {
    if (typeof Notification === 'undefined') return;
    const p = await Notification.requestPermission();
    setPerm(p);
    toast(p === 'granted' ? 'Browser alerts enabled' : 'Browser alerts blocked');
  };

  const save = async (r) => {
    try {
      if (r.id) { const { id, ...body } = r; await reminders.update(id, body); toast('Reminder updated'); } else { await reminders.add(r); toast('Reminder created'); }
      setModal(null);
    } catch (e) { toast(e.message); }
  };
  const safe = (fn) => async () => { try { await fn(); } catch (e) { toast(e.message); } };

  return (
    <>
      <div className="page-head row between">
        <div><h1>Reminders & Alerts</h1><p className="muted">Stay on schedule with reminders for workouts, meals and goals.</p></div>
        <button className="btn btn-primary" onClick={() => setModal({ title: '', type: 'Workout', time: '18:00', days: ['Mon', 'Wed', 'Fri'], enabled: true })}><FiPlus /> New reminder</button>
      </div>

      {perm !== 'granted' && perm !== 'unsupported' && (
        <div className="card row between" style={{ marginBottom: 20 }}>
          <div className="row"><FiBell color="var(--accent)" /><span>Allow browser notifications to get alerts even when this tab is in the background.</span></div>
          <button className="btn btn-ghost btn-sm" onClick={askPermission}>Enable alerts</button>
        </div>
      )}
      {!settings.notifications.reminders && (
        <div className="card row" style={{ marginBottom: 20, borderColor: 'var(--warn)' }}><FiBellOff color="var(--warn)" /> Reminder alerts are turned off in Settings.</div>
      )}

      {data.reminders.length === 0 ? <div className="card empty">No reminders yet.</div> : (
        <div className="grid grid-3">
          <AnimatePresence>
            {data.reminders.map((r) => (
              <motion.div key={r.id} layout className="card" initial={{ opacity: 0, rotateY: -25 }} animate={{ opacity: r.enabled ? 1 : 0.55, rotateY: 0 }} exit={{ opacity: 0, scale: 0.9 }} style={{ transformPerspective: 900 }}>
                <div className="row between">
                  <span className="badge accent">{r.type}</span>
                  <label className="switch" aria-label={`Toggle ${r.title}`}>
                    <input type="checkbox" checked={r.enabled} onChange={safe(() => reminders.update(r.id, { enabled: !r.enabled }))} /><span />
                  </label>
                </div>
                <h3 style={{ marginTop: 14 }}>{r.title}</h3>
                <div className="row muted" style={{ gap: 6 }}><FiClock /> {r.time}</div>
                <div className="chips" style={{ margin: '12px 0' }}>{DAYS.map((d) => <span key={d} className={`badge ${r.days.includes(d) ? 'accent' : ''}`}>{d}</span>)}</div>
                <div className="row">
                  <button className="btn btn-ghost btn-sm" onClick={() => setModal({ ...r, days: [...r.days] })}><FiEdit2 /> Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={safe(async () => { await reminders.remove(r.id); toast('Reminder deleted'); })}><FiTrash2 /></button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit reminder' : 'New reminder'}>
        {modal && <ReminderForm initial={modal} onSave={save} />}
      </Modal>
    </>
  );
}

function ReminderForm({ initial, onSave }) {
  const [r, setR] = useState(initial);
  const [err, setErr] = useState('');
  const toggleDay = (d) => setR({ ...r, days: r.days.includes(d) ? r.days.filter((x) => x !== d) : [...r.days, d] });
  return (
    <form className="form" onSubmit={(e) => {
      e.preventDefault();
      if (!r.title.trim()) return setErr('Give the reminder a title');
      if (!r.days.length) return setErr('Pick at least one day');
      onSave({ ...r, days: DAYS.filter((d) => r.days.includes(d)) });
    }}>
      {err && <p className="error">{err}</p>}
      <div className="field"><label htmlFor="rm-title">Title</label><input id="rm-title" className="input" value={r.title} onChange={(e) => setR({ ...r, title: e.target.value })} placeholder="e.g. Leg day at the gym" /></div>
      <div className="form-row">
        <div className="field"><label htmlFor="rm-type">Type</label><select id="rm-type" className="input" value={r.type} onChange={(e) => setR({ ...r, type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="field"><label htmlFor="rm-time">Time</label><input id="rm-time" type="time" className="input" value={r.time} onChange={(e) => setR({ ...r, time: e.target.value })} /></div>
      </div>
      <div className="field"><label>Repeat on</label>
        <div className="chips">{DAYS.map((d) => <button type="button" key={d} className={`chip ${r.days.includes(d) ? 'active' : ''}`} onClick={() => toggleDay(d)} aria-pressed={r.days.includes(d)}>{d}</button>)}</div>
      </div>
      <button className="btn btn-primary" type="submit">Save reminder</button>
    </form>
  );
}
