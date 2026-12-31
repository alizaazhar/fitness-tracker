import { useCallback, useEffect, useState } from 'react';
import { FiLifeBuoy, FiTrash2, FiSend, FiStar } from 'react-icons/fi';
import { api } from '../../utils/api';
import { useApp } from '../../context/AppContext';
import { fmtDate } from '../../utils/helpers';

const FILTERS = [['', 'All'], ['Open', 'Open'], ['In progress', 'In progress'], ['Resolved', 'Resolved']];
const color = { Open: 'accent', 'In progress': 'blue', Resolved: '' };
const KIND = { help: 'Help', bug: 'Issue', feedback: 'Feedback' };

export default function AdminTickets() {
  const { toast } = useApp();
  const [status, setStatus] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [replies, setReplies] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try { setItems((await api.adminTickets(status)).tickets); setErr(''); } catch (e) { setErr(e.message); } finally { setLoading(false); }
  }, [status]);
  useEffect(() => { load(); }, [load]);

  const patch = async (t, body, msg) => { try { await api.adminUpdateTicket(t.id, body); if (msg) toast(msg); load(); } catch (e) { toast(e.message); } };
  const del = async (t) => { try { await api.adminDeleteTicket(t.id); toast('Ticket deleted'); load(); } catch (e) { toast(e.message); } };

  return (
    <>
      <div className="page-head"><h1>Support tickets</h1><p className="muted">Help requests, issue reports and feedback from users. Replies appear in the user's Help & Support page.</p></div>
      <div className="chips" style={{ marginBottom: 16 }}>{FILTERS.map(([k, l]) => <button key={k} className={`chip ${status === k ? 'active' : ''}`} onClick={() => setStatus(k)}>{l}</button>)}</div>
      {err && <p className="error">{err}</p>}
      {loading && <div className="card empty">Loading…</div>}
      {!loading && items.length === 0 && !err && <div className="card empty">No tickets.</div>}
      <div className="grid" style={{ gap: 14 }}>
        {items.map((t) => (
          <div key={t.id} className="card">
            <div className="row between" style={{ alignItems: 'flex-start' }}>
              <div>
                <h3><FiLifeBuoy style={{ verticalAlign: '-2px' }} /> {t.subject}</h3>
                <div className="muted" style={{ fontSize: '.85rem' }}>
                  {t.user ? `${t.user.name} (@${t.user.username})` : 'Deleted user'} · {t.user?.email} · {fmtDate(t.date)} · {KIND[t.kind]}{t.kind === 'bug' ? ` · ${t.priority}` : ''}
                  {t.kind === 'feedback' && t.rating > 0 && <> · {[...Array(t.rating)].map((_, i) => <FiStar key={i} fill="currentColor" color="var(--warn)" />)}</>}
                </div>
              </div>
              <span className={`badge ${color[t.status]}`}>{t.status}</span>
            </div>
            <p style={{ margin: '12px 0', whiteSpace: 'pre-wrap' }}>{t.message}</p>
            {t.reply && <p style={{ borderLeft: '3px solid var(--accent)', paddingLeft: 10, marginBottom: 12 }}><strong>Your reply:</strong> {t.reply}</p>}
            <div className="field"><textarea className="input" rows={2} placeholder="Write a reply…" aria-label="Reply" value={replies[t.id] ?? ''} onChange={(e) => setReplies({ ...replies, [t.id]: e.target.value })} /></div>
            <div className="row" style={{ marginTop: 10 }}>
              <button className="btn btn-primary btn-sm" disabled={!(replies[t.id] || '').trim()} onClick={async () => { await patch(t, { reply: replies[t.id], status: t.status === 'Open' ? 'In progress' : t.status }, 'Reply sent'); setReplies({ ...replies, [t.id]: '' }); }}><FiSend /> Send reply</button>
              {t.status !== 'In progress' && t.status !== 'Resolved' && <button className="btn btn-ghost btn-sm" onClick={() => patch(t, { status: 'In progress' })}>Mark in progress</button>}
              {t.status !== 'Resolved' && <button className="btn btn-ghost btn-sm" onClick={() => patch(t, { status: 'Resolved' }, 'Ticket resolved')}>Resolve</button>}
              {t.status === 'Resolved' && <button className="btn btn-ghost btn-sm" onClick={() => patch(t, { status: 'Open' })}>Reopen</button>}
              <button className="btn btn-danger btn-sm" onClick={() => del(t)} aria-label="Delete ticket"><FiTrash2 /></button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
