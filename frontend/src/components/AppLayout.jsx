import { useEffect, useState } from 'react';
import { NavLink, useOutlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import {
  FiGrid, FiActivity, FiCoffee, FiTrendingUp, FiBarChart2, FiSearch, FiFileText, FiClock,
  FiBell, FiUser, FiSettings, FiHelpCircle, FiLogOut, FiMenu, FiHome, FiShield,
} from 'react-icons/fi';
import Logo from './Logo';
import PageTransition from './PageTransition';
import { useApp } from '../context/AppContext';

const GROUPS = [
  { label: 'Overview', links: [{ to: '/app', icon: FiGrid, label: 'Dashboard', end: true }] },
  {
    label: 'Tracking',
    links: [
      { to: '/app/workouts', icon: FiActivity, label: 'Workouts' },
      { to: '/app/nutrition', icon: FiCoffee, label: 'Nutrition' },
      { to: '/app/progress', icon: FiTrendingUp, label: 'Progress' },
    ],
  },
  {
    label: 'Insights',
    links: [
      { to: '/app/analytics', icon: FiBarChart2, label: 'Analytics' },
      { to: '/app/search', icon: FiSearch, label: 'Search' },
      { to: '/app/reports', icon: FiFileText, label: 'Reports & Export' },
    ],
  },
  {
    label: 'Account',
    links: [
      { to: '/app/reminders', icon: FiClock, label: 'Reminders' },
      { to: '/app/notifications', icon: FiBell, label: 'Notifications' },
      { to: '/app/profile', icon: FiUser, label: 'Profile' },
      { to: '/app/settings', icon: FiSettings, label: 'Settings' },
      { to: '/app/support', icon: FiHelpCircle, label: 'Support' },
    ],
  },
];

export default function AppLayout() {
  const { user, data, logout } = useApp();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const loc = useLocation();
  const nav = useNavigate();
  const outlet = useOutlet(); // captured element so the exiting page keeps its own content
  useEffect(() => setOpen(false), [loc.pathname]);

  if (!data) return null;
  const unread = data.notifications.filter((n) => !n.read).length;

  const onSearch = (e) => { e.preventDefault(); nav(`/app/search?q=${encodeURIComponent(q)}`); };

  return (
    <div className="app-shell">
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="App navigation">
        <Logo to="/app" />
        {GROUPS.map((g) => (
          <div key={g.label}>
            <div className="side-label">{g.label}</div>
            {g.links.map(({ to, icon: Icon, label, end }) => (
              <NavLink key={to} to={to} end={end} className="side-link">
                <Icon /> {label}
                {label === 'Notifications' && unread > 0 && <span className="badge accent" style={{ marginLeft: 'auto' }}>{unread}</span>}
              </NavLink>
            ))}
          </div>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: 20 }}>
          {user.role === 'admin' && <Link to="/admin" className="side-link"><FiShield /> Admin panel</Link>}
          <Link to="/" className="side-link"><FiHome /> Back to website</Link>
          <button className="side-link" style={{ background: 'none', border: 0, width: '100%' }} onClick={async () => { await logout(); nav('/'); }}>
            <FiLogOut /> Log out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu /></button>
          <form className="topbar-search" onSubmit={onSearch} role="search">
            <FiSearch />
            <input className="input" placeholder="Search workouts, meals, people…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
          </form>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <Link to="/app/notifications" className="icon-btn" aria-label={`Notifications (${unread} unread)`}>
              <FiBell />{unread > 0 && <span className="dot" />}
            </Link>
            <Link to="/app/profile" className="avatar" title={user.name}>
              {user.avatar ? <img src={user.avatar} alt="" /> : user.name[0]}
            </Link>
          </div>
        </header>
        <main className="app-content">
          <AnimatePresence mode="wait">
            <PageTransition key={loc.pathname}>
              {outlet}
            </PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
