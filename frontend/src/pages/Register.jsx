import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiUserPlus, FiCamera } from 'react-icons/fi';
import Logo from '../components/Logo';
import { AuthShell } from './Login';
import { useApp } from '../context/AppContext';
import { validateEmail } from '../utils/helpers';

export const readImage = (file, cb) => {
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { alert('Please choose an image under 2 MB'); return; }
  const r = new FileReader();
  r.onload = () => cb(r.result);
  r.readAsDataURL(file);
};

const strength = (p) => [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length;

export default function Register() {
  const { register, toast } = useApp();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', username: '', email: '', password: '', confirm: '', avatar: '', consent: false });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const s = strength(f.password);

  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Name is required';
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(f.username)) er.username = '3–20 characters: letters, numbers, _ or .';
    if (!validateEmail(f.email)) er.email = 'Enter a valid email';
    if (f.password.length < 8) er.password = 'At least 8 characters';
    if (f.password !== f.confirm) er.confirm = 'Passwords do not match';
    if (!f.consent) er.consent = 'Please accept the terms and privacy policy';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      await register({ name: f.name.trim(), username: f.username.trim(), email: f.email.trim(), password: f.password, avatar: f.avatar });
      toast('Account created. Welcome to Fitness Tracker!');
      nav('/app');
    } catch (err) { setErrors({ form: err.message }); } finally { setBusy(false); }
  };

  return (
    <AuthShell>
        <form className="card form" onSubmit={submit} noValidate>
          <div style={{ textAlign: 'center' }}><Logo /><h1 style={{ fontSize: '1.4rem', marginTop: 18 }}>Create your account</h1><p className="muted">It's free and takes a minute</p></div>
          {errors.form && <p className="error" role="alert">{errors.form}</p>}
          <div className="row">
            <label className="avatar lg" style={{ cursor: 'pointer', width: 72, height: 72 }} title="Upload profile picture">
              {f.avatar ? <img src={f.avatar} alt="Profile preview" /> : <FiCamera />}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => readImage(e.target.files[0], (src) => setF({ ...f, avatar: src }))} />
            </label>
            <span className="muted" style={{ fontSize: '.85rem' }}>Profile picture<br />(optional)</span>
          </div>
          <div className="field"><label htmlFor="r-name">Full name</label><input id="r-name" className="input" value={f.name} onChange={set('name')} />{errors.name && <span className="error">{errors.name}</span>}</div>
          <div className="form-row">
            <div className="field"><label htmlFor="r-user">Username</label><input id="r-user" className="input" autoComplete="username" value={f.username} onChange={set('username')} />{errors.username && <span className="error">{errors.username}</span>}</div>
            <div className="field"><label htmlFor="r-email">Email</label><input id="r-email" type="email" className="input" value={f.email} onChange={set('email')} />{errors.email && <span className="error">{errors.email}</span>}</div>
          </div>
          <div className="form-row">
            <div className="field"><label htmlFor="r-pw">Password</label><input id="r-pw" type="password" className="input" autoComplete="new-password" value={f.password} onChange={set('password')} />{errors.password && <span className="error">{errors.password}</span>}</div>
            <div className="field"><label htmlFor="r-cf">Confirm password</label><input id="r-cf" type="password" className="input" autoComplete="new-password" value={f.confirm} onChange={set('confirm')} />{errors.confirm && <span className="error">{errors.confirm}</span>}</div>
          </div>
          {f.password && (
            <div>
              <div className="progress-bar"><div style={{ width: `${s * 25}%`, background: s < 2 ? 'var(--danger)' : s < 4 ? 'var(--warn)' : 'var(--accent)' }} /></div>
              <small className="muted">Password strength: {['Very weak', 'Weak', 'Fair', 'Good', 'Strong'][s]}</small>
            </div>
          )}
          <label className="row" style={{ gap: 8, fontSize: '.88rem', flexWrap: 'nowrap', alignItems: 'flex-start' }}>
            <input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} style={{ marginTop: 5 }} />
            <span className="muted">I agree to the <Link to="/terms" style={{ color: 'var(--accent)' }}>Terms</Link> and consent to my data being processed under the <Link to="/privacy" style={{ color: 'var(--accent)' }}>Privacy Policy</Link>.</span>
          </label>
          {errors.consent && <span className="error">{errors.consent}</span>}
          <button className="btn btn-primary" type="submit" disabled={busy}><FiUserPlus /> {busy ? 'Creating account…' : 'Create account'}</button>
          <p className="muted" style={{ textAlign: 'center' }}>Already have an account? <Link to="/login" style={{ color: 'var(--accent)' }}>Log in</Link></p>
        </form>
    </AuthShell>
  );
}
