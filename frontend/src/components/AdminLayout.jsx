import { useEffect, useState } from 'react';
import { NavLink, useOutlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { FiGrid, FiUsers, FiMail, FiLogOut, FiMenu, FiHome, FiShield, FiUser, FiLifeBuoy } from 'react-icons/fi';
import Logo from './Logo';
import PageTransition from './PageTransition';
import { useApp } from '../context/AppContext';

const LINKS = [
  { to: '/admin', icon: FiGrid, label: 'Overview', end: true },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
  { to: '/admin/messages', icon: FiMail, label: 'Messages' },
  { to: '/admin/tickets', icon: FiLifeBuoy, label: 'Support tickets' },
];

export default function AdminLayout() {
  const { user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();
  const outlet = useOutlet();
  useEffect(() => setOpen(false), [loc.pathname]);

  return (
    <div className="app-shell">
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Admin navigation">
        <Logo to="/admin" />
        <div className="side-label">Admin panel</div>
        {LINKS.map(({ to, icon: Icon, label, end }) => (
          <NavLink key={to} to={to} end={end} className="side-link"><Icon /> {label}</NavLink>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: 20 }}>
          <Link to="/app" className="side-link"><FiUser /> My dashboard</Link>
          <Link to="/" className="side-link"><FiHome /> Back to website</Link>
          <button className="side-link" style={{ background: 'none', border: 0, width: '100%' }} onClick={async () => { await logout(); nav('/'); }}>
            <FiLogOut /> Log out
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu /></button>
          <span className="badge accent row" style={{ gap: 6 }}><FiShield /> Admin</span>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <span className="muted" style={{ fontSize: '.9rem' }}>{user.name}</span>
            <div className="avatar">{user.avatar ? <img src={user.avatar} alt="" /> : user.name[0]}</div>
          </div>
        </header>
        <main className="app-content">
          <AnimatePresence mode="wait">
            <PageTransition key={loc.pathname}>{outlet}</PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
