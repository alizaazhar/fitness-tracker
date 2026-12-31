import { useCallback, useEffect, useState } from 'react';
import { FiMail, FiCheck, FiTrash2, FiEye } from 'react-icons/fi';
import { api } from '../../utils/api';
import { useApp } from '../../context/AppContext';
import { timeAgo } from '../../utils/helpers';

const FILTERS = [['', 'All'], ['new', 'New'], ['read', 'Read'], ['resolved', 'Resolved']];
const color = { new: 'accent', read: 'blue', resolved: '' };

export default function AdminMessages() {
  const { toast } = useApp();
  const [status, setStatus] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems((await api.adminMessages(status)).messages); setErr(''); } catch (e) { setErr(e.message); } finally { setLoading(false); }
  }, [status]);
  useEffect(() => { load(); }, [load]);

  const setS = async (m, s) => { try { await api.adminUpdateMessage(m.id, s); load(); } catch (e) { toast(e.message); } };
  const del = async (m) => { try { await api.adminDeleteMessage(m.id); toast('Message deleted'); load(); } catch (e) { toast(e.message); } };

  return (
    <>
      <div className="page-head"><h1>Messages</h1><p className="muted">Messages sent from the Contact page.</p></div>
      <div className="chips" style={{ marginBottom: 16 }}>{FILTERS.map(([k, l]) => <button key={k} className={`chip ${status === k ? 'active' : ''}`} onClick={() => setStatus(k)}>{l}</button>)}</div>
      {err && <p className="error">{err}</p>}
      {!loading && items.length === 0 && !err && <div className="card empty">No messages.</div>}
      <div className="grid" style={{ gap: 14 }}>
        {items.map((m) => (
          <div key={m.id} className="card">
            <div className="row between" style={{ alignItems: 'flex-start' }}>
              <div><h3>{m.subject}</h3><div className="muted" style={{ fontSize: '.85rem' }}>{m.name} · <a href={`mailto:${m.email}`} style={{ color: 'var(--accent)' }}>{m.email}</a> · {timeAgo(m.date)}</div></div>
              <span className={`badge ${color[m.status]}`}>{m.status}</span>
            </div>
            <p style={{ margin: '12px 0', whiteSpace: 'pre-wrap' }}>{m.message}</p>
            <div className="row">
              <a className="btn btn-primary btn-sm" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`} onClick={() => m.status === 'new' && setS(m, 'read')}><FiMail /> Reply</a>
              {m.status !== 'read' && <button className="btn btn-ghost btn-sm" onClick={() => setS(m, 'read')}><FiEye /> Mark read</button>}
              {m.status !== 'resolved' && <button className="btn btn-ghost btn-sm" onClick={() => setS(m, 'resolved')}><FiCheck /> Resolve</button>}
              <button className="btn btn-danger btn-sm" onClick={() => del(m)} aria-label="Delete message"><FiTrash2 /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
