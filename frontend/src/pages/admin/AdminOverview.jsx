import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { FiUsers, FiUserPlus, FiActivity, FiSlash, FiMail, FiLifeBuoy, FiDatabase } from 'react-icons/fi';
import { api } from '../../utils/api';
import { ChartCard, axisProps, tooltipProps } from '../../components/charts';
import { shortDate, fmtDate } from '../../utils/helpers';

export default function AdminOverview() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.adminStats().then(setS).catch((e) => setErr(e.message)); }, []);

  if (err) return <div className="card"><p className="error">{err}</p></div>;
  if (!s) return <div className="card empty">Loading…</div>;

  const cards = [
    { icon: FiUsers, label: 'Total users', value: s.total },
    { icon: FiUserPlus, label: 'New this week', value: s.newThisWeek },
    { icon: FiActivity, label: 'Active this week', value: s.activeWeek },
    { icon: FiSlash, label: 'Blocked', value: s.blocked },
    { icon: FiMail, label: 'New messages', value: s.newMessages, to: '/admin/messages' },
    { icon: FiLifeBuoy, label: 'Open tickets', value: s.openTickets, to: '/admin/tickets' },
    { icon: FiDatabase, label: 'Workouts logged', value: s.workouts },
    { icon: FiDatabase, label: 'Meals logged', value: s.meals },
    { icon: FiDatabase, label: 'Progress entries', value: s.progressEntries },
  ];

  return (
    <>
      <div className="page-head"><h1>Admin overview</h1><p className="muted">Users and activity across Fitness Tracker.</p></div>

      <div className="grid grid-4" style={{ marginBottom: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>
        {cards.map((c) => {
          const body = <div className="stat"><div className="feature-icon"><c.icon /></div><div><small>{c.label}</small><strong>{c.value}</strong></div></div>;
          return c.to ? <Link key={c.label} to={c.to} className="card">{body}</Link> : <div key={c.label} className="card">{body}</div>;
        })}
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <ChartCard title="New signups" sub="Last 14 days">
          <ResponsiveContainer>
            <BarChart data={s.signups.map((d) => ({ date: shortDate(d.date), count: d.count }))} margin={{ left: -20 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axisProps} interval={1} />
              <YAxis allowDecimals={false} {...axisProps} />
              <Tooltip {...tooltipProps} />
              <Bar dataKey="count" name="Signups" fill="#b6f23f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="card">
          <div className="row between"><h3>Latest users</h3><Link to="/admin/users" className="muted" style={{ fontSize: '.85rem' }}>View all</Link></div>
          {s.recent.map((u) => (
            <div key={u.id} className="list-item">
              <div className="avatar">{u.avatar ? <img src={u.avatar} alt="" /> : u.name[0]}</div>
              <div style={{ flex: 1, minWidth: 0 }}><strong>{u.name}</strong><div className="muted" style={{ fontSize: '.82rem' }}>@{u.username} · {fmtDate(u.joined.slice(0, 10))}</div></div>
              <span className={`badge ${u.role === 'admin' ? 'accent' : ''}`}>{u.role}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
