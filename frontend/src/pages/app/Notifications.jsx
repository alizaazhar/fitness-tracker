import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiActivity, FiAward, FiUserPlus, FiMessageSquare, FiBell, FiX, FiCheck } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { timeAgo } from '../../utils/helpers';

const ICONS = { workout: FiActivity, goal: FiAward, follower: FiUserPlus, forum: FiMessageSquare, reminder: FiBell };
const FILTERS = [['all', 'All'], ['unread', 'Unread'], ['workout', 'Workouts'], ['goal', 'Goals'], ['follower', 'Followers'], ['forum', 'Forum']];

export default function Notifications() {
  const { data, markAllRead, toggleRead, clearNotification } = useApp();
  const [filter, setFilter] = useState('all');
  const list = data.notifications.filter((n) => filter === 'all' || (filter === 'unread' ? !n.read : n.type === filter));
  const unread = data.notifications.filter((n) => !n.read).length;

  return (
    <>
      <div className="page-head row between">
        <div><h1>Notifications</h1><p className="muted">{unread} unread · workout completions, goals, followers and forum replies.</p></div>
        <div className="row">
          <Link to="/app/settings" className="btn btn-ghost btn-sm">Preferences</Link>
          <button className="btn btn-primary btn-sm" onClick={markAllRead} disabled={!unread}><FiCheck /> Mark all read</button>
        </div>
      </div>
      <div className="chips" style={{ marginBottom: 16 }}>{FILTERS.map(([k, l]) => <button key={k} className={`chip ${filter === k ? 'active' : ''}`} onClick={() => setFilter(k)}>{l}</button>)}</div>
      <div className="card">
        {list.length === 0 && <div className="empty">You're all caught up 🎉</div>}
        <AnimatePresence initial={false}>
          {list.map((n) => {
            const Icon = ICONS[n.type] || FiBell;
            return (
              <motion.div key={n.id} layout className="list-item" initial={{ opacity: 0, rotateX: -40 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, x: 80 }}
                style={{ background: n.read ? 'transparent' : 'color-mix(in srgb, var(--accent) 6%, transparent)', borderRadius: 10, paddingInline: 10 }}>
                <div className="feature-icon" style={{ margin: 0, width: 40, height: 40, fontSize: '1.1rem' }}><Icon /></div>
                <button style={{ flex: 1, textAlign: 'left', background: 'none', border: 0, color: 'inherit' }} onClick={() => toggleRead(n.id)} aria-label={n.read ? 'Mark unread' : 'Mark read'}>
                  <div style={{ fontWeight: n.read ? 400 : 600 }}>{n.text}</div>
                  <small className="muted">{timeAgo(n.date)}</small>
                </button>
                {!n.read && <span className="dot" style={{ position: 'static' }} aria-label="Unread" />}
                <button className="icon-btn" onClick={() => clearNotification(n.id)} aria-label="Dismiss"><FiX /></button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}
