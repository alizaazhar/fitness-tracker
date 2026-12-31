import { useState } from 'react';
import { FiHelpCircle, FiAlertTriangle, FiMessageCircle, FiStar, FiSend, FiMail } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { FAQS } from '../Faq';
import { fmtDate } from '../../utils/helpers';

const KINDS = [
  { key: 'help', label: 'Get help', icon: FiHelpCircle, desc: 'Questions about using Fitness Tracker' },
  { key: 'bug', label: 'Report an issue', icon: FiAlertTriangle, desc: 'Something is broken or not working' },
  { key: 'feedback', label: 'Send feedback', icon: FiMessageCircle, desc: 'Ideas and suggestions' },
];

export default function Support() {
  const { data, tickets, toast } = useApp();
  const [kind, setKind] = useState('help');
  const [f, setF] = useState({ subject: '', message: '', priority: 'Normal', rating: 0 });
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!f.subject.trim() || f.message.trim().length < 10) return setErr('Please add a subject and a message of at least 10 characters');
    setErr('');
    try {
      await tickets.add({ kind, ...f });
      setF({ subject: '', message: '', priority: 'Normal', rating: 0 });
      toast(kind === 'feedback' ? 'Thanks for your feedback!' : 'Ticket submitted. We will reply here and by email.');
    } catch (er) { setErr(er.message); }
  };

  return (
    <>
      <div className="page-head"><h1>Help & Support</h1><p className="muted">Contact us for assistance, report issues or share feedback.</p></div>

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        {KINDS.map((k) => (
          <button key={k.key} className="card" onClick={() => setKind(k.key)} aria-pressed={kind === k.key} style={{ textAlign: 'left', color: 'inherit', borderColor: kind === k.key ? 'var(--accent)' : undefined }}>
            <div className="feature-icon"><k.icon /></div><h3>{k.label}</h3><p className="muted" style={{ fontSize: '.9rem' }}>{k.desc}</p>
          </button>
        ))}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', alignItems: 'start' }}>
        <form className="card form" onSubmit={submit}>
          <h3>{KINDS.find((k) => k.key === kind).label}</h3>
          {err && <p className="error">{err}</p>}
          <div className="field"><label htmlFor="t-sub">Subject</label><input id="t-sub" className="input" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} /></div>
          {kind === 'bug' && (
            <div className="field"><label htmlFor="t-pr">Priority</label><select id="t-pr" className="input" value={f.priority} onChange={(e) => setF({ ...f, priority: e.target.value })}>{['Low', 'Normal', 'High', 'Urgent'].map((p) => <option key={p}>{p}</option>)}</select></div>
          )}
          {kind === 'feedback' && (
            <div className="field"><label>How would you rate Fitness Tracker?</label>
              <div className="row" role="radiogroup">{[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} role="radio" aria-checked={f.rating === n} aria-label={`${n} stars`} onClick={() => setF({ ...f, rating: n })}
                  style={{ background: 'none', border: 0, fontSize: '1.6rem', color: n <= f.rating ? 'var(--warn)' : 'var(--border)' }}><FiStar fill={n <= f.rating ? 'currentColor' : 'none'} /></button>
              ))}</div>
            </div>
          )}
          <div className="field"><label htmlFor="t-msg">{kind === 'bug' ? 'What happened? Steps to reproduce' : 'Message'}</label><textarea id="t-msg" className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
          <button className="btn btn-primary" type="submit"><FiSend /> Submit</button>
          <p className="muted row" style={{ gap: 6, fontSize: '.85rem' }}><FiMail /> Or email support@fitnesstracker.app · replies within 24 hours</p>
        </form>

        <div className="grid" style={{ gap: 20 }}>
          <div className="card">
            <h3 style={{ marginBottom: 8 }}>My tickets</h3>
            {data.tickets.length === 0 ? <p className="muted">No tickets yet.</p> : data.tickets.map((t) => (
              <div key={t.id} className="list-item">
                <div style={{ flex: 1 }}><strong>{t.subject}</strong><div className="muted" style={{ fontSize: '.82rem' }}>{fmtDate(t.date)} · {KINDS.find((k) => k.key === t.kind)?.label}</div>
                  {t.reply && <div style={{ marginTop: 6, fontSize: '.88rem', borderLeft: '3px solid var(--accent)', paddingLeft: 10 }}><strong>Support:</strong> {t.reply}</div>}</div>
                <span className="badge blue">{t.status}</span>
              </div>
            ))}
          </div>
          <div className="card" style={{ display: 'grid', gap: 10 }}>
            <h3>Quick answers</h3>
            {FAQS.slice(0, 5).map(([q, a]) => <details key={q} className="faq"><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </div>
    </>
  );
}
