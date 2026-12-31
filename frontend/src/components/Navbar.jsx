import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { FiMenu, FiX, FiChevronDown } from 'react-icons/fi';
import Logo from './Logo';
import { useApp } from '../context/AppContext';

export const MAIN_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/features', label: 'Features' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];
export const MORE_LINKS = [
  { to: '/programs', label: 'Programs' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/faq', label: 'FAQ' },
];
export const NAV_LINKS = [...MAIN_LINKS, ...MORE_LINKS];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const moreRef = useRef(null);
  const { user } = useApp();
  const loc = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  useEffect(() => { setOpen(false); setMore(false); }, [loc.pathname]);
  useEffect(() => {
    const close = (e) => { if (moreRef.current && !moreRef.current.contains(e.target)) setMore(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  return (
    <header className={`navbar ${scrolled || open ? 'scrolled' : ''}`}>
      <nav className="container nav-inner" aria-label="Main">
        <Logo />
        <ul className="nav-links">
          {MAIN_LINKS.map((l) => (
            <li key={l.to}><NavLink to={l.to} end={l.to === '/'}>{l.label}</NavLink></li>
          ))}
          <li className="nav-more" ref={moreRef}>
            <button className={`nav-more-btn ${more || MORE_LINKS.some((l) => l.to === loc.pathname) ? 'active' : ''}`} onClick={() => setMore((m) => !m)} aria-expanded={more} aria-haspopup="menu">
              More <FiChevronDown style={{ transition: 'transform .2s', transform: more ? 'rotate(180deg)' : 'none' }} />
            </button>
            <AnimatePresence>
              {more && (
                <motion.div className="dropdown" role="menu" initial={{ opacity: 0, y: -8, rotateX: -30 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -8 }} style={{ transformOrigin: 'top', transformPerspective: 600 }}>
                  {MORE_LINKS.map((l) => <NavLink key={l.to} to={l.to} role="menuitem">{l.label}</NavLink>)}
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        </ul>
        <div className="nav-cta">
          {user ? (
            <Link to="/app" className="btn btn-primary btn-sm desktop">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm desktop">Log in</Link>
              <Link to="/register" className="btn btn-primary btn-sm desktop">Get started</Link>
            </>
          )}
          <button className="icon-btn burger" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div className="mobile-menu" initial={{ opacity: 0, rotateX: -60, transformOrigin: 'top' }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: -60 }}>
            {NAV_LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'}>{l.label}</NavLink>)}
            {user ? <Link to="/app" className="btn btn-primary">Dashboard</Link> : (
              <div className="row" style={{ marginTop: 8 }}>
                <Link to="/login" className="btn btn-ghost" style={{ flex: 1 }}>Log in</Link>
                <Link to="/register" className="btn btn-primary" style={{ flex: 1 }}>Get started</Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
