import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLogIn } from 'react-icons/fi';
import { motion } from 'framer-motion';
import { FiArrowLeft } from 'react-icons/fi';
import Logo from '../components/Logo';
import { useApp } from '../context/AppContext';

export function AuthShell({ children }) {
  return (
    <div className="auth-page">
      <Link to="/" className="auth-back"><FiArrowLeft /> Back to home</Link>
      <motion.div className="auth-card-wrap" initial={{ opacity: 0, rotateX: -18, y: 40 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} style={{ transformPerspective: 1200 }}>
        {children}
      </motion.div>
    </div>
  );
}

export default function Login() {
  const { login, toast } = useApp();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ id: '', password: '', remember: true });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.id || !form.password) return setError('Please fill in both fields');
    setBusy(true);
    try {
      const u = await login(form.id.trim(), form.password);
      toast(`Welcome back, ${u.name.split(' ')[0]}!`);
      nav(loc.state?.from || (u.role === 'admin' ? '/admin' : '/app'), { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };

  return (
    <AuthShell>
        <form className="card form" onSubmit={submit} noValidate>
          <div style={{ textAlign: 'center' }}><Logo /><h1 style={{ fontSize: '1.4rem', marginTop: 18 }}>Welcome back</h1><p className="muted">Log in to your account</p></div>
          {error && <p className="error" role="alert">{error}</p>}
          <div className="field"><label htmlFor="l-id">Username or email</label>
            <input id="l-id" className="input" autoComplete="username" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} />
          </div>
          <div className="field"><label htmlFor="l-pw">Password</label>
            <div style={{ position: 'relative' }}>
              <input id="l-pw" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" className="icon-btn" style={{ position: 'absolute', right: 5, top: 5, width: 34, height: 34 }} onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <FiEyeOff /> : <FiEye />}</button>
            </div>
          </div>
          <div className="row between" style={{ fontSize: '.88rem' }}>
            <label className="row" style={{ gap: 8 }}><input type="checkbox" checked={form.remember} onChange={(e) => setForm({ ...form, remember: e.target.checked })} /> Remember me</label>
            <a href="#" className="muted" onClick={(e) => { e.preventDefault(); toast('Password reset link will be emailed once the backend is connected.'); }}>Forgot password?</a>
          </div>
          <button className="btn btn-primary" type="submit" disabled={busy}><FiLogIn /> {busy ? 'Logging in…' : 'Log in'}</button>
          <p className="muted" style={{ textAlign: 'center' }}>New here? <Link to="/register" style={{ color: 'var(--accent)' }}>Create an account</Link></p>
        </form>
    </AuthShell>
  );
}
