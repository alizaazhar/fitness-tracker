import { useState } from 'react';
import { FiCamera, FiSave, FiActivity, FiTrendingUp, FiUsers, FiCalendar } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { readImage } from '../Register';
import { fmtDate, validateEmail, showLength, toCm, fromCm } from '../../utils/helpers';

export default function Profile() {
  const { user, data, updateProfile, settings, toast } = useApp();
  const units = settings.units;
  const [f, setF] = useState({ name: user.name, email: user.email, bio: user.bio || '', age: user.age || '', gender: user.gender || '', height: fromCm(user.height, units), location: user.location || '', avatar: user.avatar || '' });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (!f.name.trim()) er.name = 'Name is required';
    if (!validateEmail(f.email)) er.email = 'Enter a valid email';
    setErrors(er);
    if (Object.keys(er).length) return;
    try {
      await updateProfile({ name: f.name.trim(), email: f.email.trim(), bio: f.bio, age: f.age, gender: f.gender, location: f.location, avatar: f.avatar, height: f.height === '' ? '' : toCm(+f.height, units) });
      toast('Profile updated');
    } catch (err) { setErrors({ email: err.message }); }
  };

  const completed = data.workouts.filter((w) => w.completed).length;
  const stats = [
    { icon: FiActivity, label: 'Workouts', value: completed },
    { icon: FiTrendingUp, label: 'Progress entries', value: data.progress.length },
    { icon: FiUsers, label: 'Followers / Following', value: `${data.followers} / ${data.following.length}` },
    { icon: FiCalendar, label: 'Member since', value: fmtDate(user.joined.slice(0, 10)) },
  ];

  return (
    <>
      <div className="page-head"><h1>My profile</h1><p className="muted">Your personal information and public profile.</p></div>

      <div className="card" style={{ marginBottom: 20, background: 'linear-gradient(120deg, color-mix(in srgb, var(--accent) 16%, var(--surface)), var(--surface))' }}>
        <div className="row" style={{ gap: 22 }}>
          <label className="avatar lg" style={{ cursor: 'pointer', position: 'relative' }} title="Change profile picture">
            {f.avatar ? <img src={f.avatar} alt={`${user.name}'s profile`} /> : user.name[0]}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => readImage(e.target.files[0], (src) => setF({ ...f, avatar: src }))} />
            <span style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--accent)', color: 'var(--accent-ink)', borderRadius: '50%', width: 28, height: 28, display: 'grid', placeItems: 'center', fontSize: '.9rem' }}><FiCamera /></span>
          </label>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.6rem' }}>{user.name}</h2>
            <div className="muted">@{user.username} {user.location && `· ${user.location}`}</div>
            {user.bio && <p style={{ marginTop: 8 }}>{user.bio}</p>}
            <div className="chips" style={{ marginTop: 10 }}>
              {user.age && <span className="badge">{user.age} yrs</span>}
              {user.height && <span className="badge">{showLength(user.height, units)}</span>}
              <span className={`badge ${settings.privacy.publicProfile ? 'accent' : ''}`}>{settings.privacy.publicProfile ? 'Public profile' : 'Private profile'}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        {stats.map((s) => <div key={s.label} className="card stat"><div className="feature-icon"><s.icon /></div><div><small>{s.label}</small><strong style={{ fontSize: '1.2rem' }}>{s.value}</strong></div></div>)}
      </div>

      <form className="card form" onSubmit={save} noValidate>
        <h3>Edit information</h3>
        <div className="form-row">
          <div className="field"><label htmlFor="pf-name">Full name</label><input id="pf-name" className="input" value={f.name} onChange={set('name')} />{errors.name && <span className="error">{errors.name}</span>}</div>
          <div className="field"><label htmlFor="pf-user">Username</label><input id="pf-user" className="input" value={user.username} disabled /></div>
          <div className="field"><label htmlFor="pf-email">Email</label><input id="pf-email" className="input" type="email" value={f.email} onChange={set('email')} />{errors.email && <span className="error">{errors.email}</span>}</div>
        </div>
        <div className="form-row">
          <div className="field"><label htmlFor="pf-age">Age</label><input id="pf-age" className="input" type="number" min="10" max="100" value={f.age} onChange={set('age')} /></div>
          <div className="field"><label htmlFor="pf-gender">Gender</label><select id="pf-gender" className="input" value={f.gender} onChange={set('gender')}><option value="">Prefer not to say</option><option>Male</option><option>Female</option><option>Other</option></select></div>
          <div className="field"><label htmlFor="pf-h">Height ({units === 'imperial' ? 'in' : 'cm'})</label><input id="pf-h" className="input" type="number" value={f.height} onChange={set('height')} /></div>
          <div className="field"><label htmlFor="pf-loc">Location</label><input id="pf-loc" className="input" value={f.location} onChange={set('location')} /></div>
        </div>
        <div className="field"><label htmlFor="pf-bio">Bio</label><textarea id="pf-bio" className="input" maxLength={200} value={f.bio} onChange={set('bio')} placeholder="Tell people about your fitness goals" /><small className="muted">{f.bio.length}/200</small></div>
        <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary" type="submit"><FiSave /> Save changes</button></div>
      </form>
    </>
  );
}
