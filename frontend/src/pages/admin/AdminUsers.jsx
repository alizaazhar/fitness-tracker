import { useCallback, useEffect, useState } from 'react';
import { FiSearch, FiSlash, FiCheckCircle, FiShield, FiUser, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { api } from '../../utils/api';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import { fmtDate } from '../../utils/helpers';

export default function AdminUsers() {
  const { user: me, toast } = useApp();
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ users: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [confirm, setConfirm] = useState(null);

  // debounce the search box
  useEffect(() => { const t = setTimeout(() => { setSearch(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);

  const load = useCallback(async () => {
    setLoading(true);
    try { setData(await api.adminUsers({ search, role, status, page, limit: 10 })); setErr(''); } catch (e) { setErr(e.message); } finally { setLoading(false); }
  }, [search, role, status, page]);
  useEffect(() => { load(); }, [load]);

  const patch = async (u, body, msg) => {
    try { await api.adminUpdateUser(u.id, body); toast(msg); load(); } catch (e) { toast(e.message); }
  };
  const remove = async () => {
    try { await api.adminDeleteUser(confirm.id); toast('User deleted'); setConfirm(null); load(); } catch (e) { toast(e.message); setConfirm(null); }
  };

  return (
    <>
      <div className="page-head"><h1>Users</h1><p className="muted">{data.total} registered user{data.total !== 1 && 's'} in the database.</p></div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row">
          <div style={{ position: 'relative', flex: '1 1 260px' }}>
            <FiSearch style={{ position: 'absolute', left: 14, top: '50%', translate: '0 -50%', color: 'var(--muted)' }} />
            <input className="input" style={{ paddingLeft: 40 }} placeholder="Search name, username or email…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
          </div>
          <select className="input" style={{ width: 'auto' }} value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} aria-label="Role"><option value="">All roles</option><option value="user">Users</option><option value="admin">Admins</option></select>
          <select className="input" style={{ width: 'auto' }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status"><option value="">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option></select>
        </div>
      </div>

      {err && <p className="error" style={{ marginBottom: 12 }}>{err}</p>}

      <div className="card">
        <div className="table-wrap" style={{ opacity: loading ? 0.6 : 1 }}>
          <table className="table">
            <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th>Last login</th><th>Actions</th></tr></thead>
            <tbody>
              {data.users.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td><div className="row" style={{ flexWrap: 'nowrap', gap: 10 }}><div className="avatar">{u.avatar ? <img src={u.avatar} alt="" /> : u.name[0]}</div><div><strong>{u.name}</strong>{self && <span className="badge accent" style={{ marginLeft: 6 }}>You</span>}<div className="muted" style={{ fontSize: '.8rem' }}>@{u.username}</div></div></div></td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === 'admin' ? 'accent' : ''}`}>{u.role}</span></td>
                    <td><span className={`badge ${u.blocked ? '' : 'blue'}`} style={u.blocked ? { color: 'var(--danger)' } : undefined}>{u.blocked ? 'Blocked' : 'Active'}</span></td>
                    <td>{fmtDate(u.joined.slice(0, 10))}</td>
                    <td>{u.lastLogin ? fmtDate(u.lastLogin.slice(0, 10)) : '-'}</td>
                    <td>
                      <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
                        <button className="icon-btn" disabled={self} title={u.blocked ? 'Unblock' : 'Block'} aria-label={u.blocked ? 'Unblock user' : 'Block user'} onClick={() => patch(u, { blocked: !u.blocked }, u.blocked ? 'User unblocked' : 'User blocked')}>{u.blocked ? <FiCheckCircle /> : <FiSlash />}</button>
                        <button className="icon-btn" disabled={self} title={u.role === 'admin' ? 'Remove admin' : 'Make admin'} aria-label="Toggle admin role" onClick={() => patch(u, { role: u.role === 'admin' ? 'user' : 'admin' }, u.role === 'admin' ? 'Admin role removed' : 'Made admin')}>{u.role === 'admin' ? <FiUser /> : <FiShield />}</button>
                        <button className="icon-btn" disabled={self} title="Delete" aria-label="Delete user" onClick={() => setConfirm(u)}><FiTrash2 /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!loading && data.users.length === 0 && <div className="empty">No users match your filters.</div>}
        <div className="row between" style={{ marginTop: 16 }}>
          <small className="muted">Page {page} of {data.pages}</small>
          <div className="row">
            <button className="btn btn-ghost btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><FiChevronLeft /> Prev</button>
            <button className="btn btn-ghost btn-sm" disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)}>Next <FiChevronRight /></button>
          </div>
        </div>
      </div>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title="Delete user?">
        <p className="muted">{confirm?.name} (@{confirm?.username}) will be permanently removed from the database. This cannot be undone.</p>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 20 }}>
          <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={remove}>Delete</button>
        </div>
      </Modal>
    </>
  );
}
