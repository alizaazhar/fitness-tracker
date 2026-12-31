import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiMoon, FiSun, FiMonitor, FiShield, FiBell, FiSliders, FiLock, FiTrash2, FiDownload } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';

function Toggle({ label, desc, checked, onChange }) {
  return (
    <div className="list-item">
      <div style={{ flex: 1 }}><strong style={{ fontWeight: 600 }}>{label}</strong>{desc && <div className="muted" style={{ fontSize: '.85rem' }}>{desc}</div>}</div>
      <label className="switch" aria-label={label}><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span /></label>
    </div>
  );
}

export default function Settings() {
  const { settings, setSettings, changePassword, deleteAccount, resetData, clearData, data, user, toast } = useApp();
  const nav = useNavigate();
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwErr, setPwErr] = useState('');
  const [danger, setDanger] = useState(null);

  const setNotif = (k) => (v) => setSettings((s) => ({ ...s, notifications: { ...s.notifications, [k]: v } }));
  const setPriv = (k) => (v) => setSettings((s) => ({ ...s, privacy: { ...s.privacy, [k]: v } }));

  const submitPw = async (e) => {
    e.preventDefault();
    setPwErr('');
    if (pw.next.length < 8) return setPwErr('New password must be at least 8 characters');
    if (pw.next !== pw.confirm) return setPwErr('Passwords do not match');
    try { await changePassword(pw.current, pw.next); setPw({ current: '', next: '', confirm: '' }); toast('Password changed'); } catch (err) { setPwErr(err.message); }
  };

  const exportAll = () => {
    const { password, ...safeUser } = user;
    const url = URL.createObjectURL(new Blob([JSON.stringify({ user: safeUser, settings, ...data }, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: 'fitness-tracker-my-data.json' }).click();
    URL.revokeObjectURL(url);
    toast('Your data has been downloaded');
  };

  const themeBtn = (val, Icon, label) => (
    <button className={`chip ${settings.theme === val ? 'active' : ''}`} onClick={() => setSettings((s) => ({ ...s, theme: val === 'system' ? (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : val }))}>
      <Icon style={{ verticalAlign: -2, marginRight: 6 }} />{label}
    </button>
  );

  return (
    <>
      <div className="page-head"><h1>Settings</h1><p className="muted">Customise notifications, units, theme and privacy.</p></div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', alignItems: 'start' }}>
        <div className="card">
          <h3 className="row" style={{ gap: 8 }}><FiSliders /> Appearance & units</h3>
          <div className="list-item"><div style={{ flex: 1 }}><strong style={{ fontWeight: 600 }}>Theme</strong></div>
            <div className="chips">{themeBtn('dark', FiMoon, 'Dark')}{themeBtn('light', FiSun, 'Light')}{themeBtn('system', FiMonitor, 'System')}</div></div>
          <div className="list-item"><div style={{ flex: 1 }}><strong style={{ fontWeight: 600 }}>Units of measurement</strong><div className="muted" style={{ fontSize: '.85rem' }}>Weight and body measurements</div></div>
            <div className="chips">
              <button className={`chip ${settings.units === 'metric' ? 'active' : ''}`} onClick={() => setSettings((s) => ({ ...s, units: 'metric' }))}>Metric (kg, cm)</button>
              <button className={`chip ${settings.units === 'imperial' ? 'active' : ''}`} onClick={() => setSettings((s) => ({ ...s, units: 'imperial' }))}>Imperial (lb, in)</button>
            </div></div>
        </div>

        <div className="card">
          <h3 className="row" style={{ gap: 8 }}><FiBell /> Notifications</h3>
          <Toggle label="Workout completion" desc="When you finish a workout" checked={settings.notifications.workout} onChange={setNotif('workout')} />
          <Toggle label="Goal achievements" desc="When you hit a fitness goal" checked={settings.notifications.goal} onChange={setNotif('goal')} />
          <Toggle label="New followers" checked={settings.notifications.follower} onChange={setNotif('follower')} />
          <Toggle label="Forum responses" checked={settings.notifications.forum} onChange={setNotif('forum')} />
          <Toggle label="Reminder alerts" desc="Workout, meal and goal reminders" checked={settings.notifications.reminders} onChange={setNotif('reminders')} />
          <Toggle label="Email notifications" desc="Weekly summary and important updates" checked={settings.notifications.email} onChange={setNotif('email')} />
        </div>

        <div className="card">
          <h3 className="row" style={{ gap: 8 }}><FiShield /> Privacy & data</h3>
          <Toggle label="Public profile" desc="Other users can find and follow you" checked={settings.privacy.publicProfile} onChange={setPriv('publicProfile')} />
          <Toggle label="Share progress with followers" desc="Followers can see your progress charts" checked={settings.privacy.shareProgress} onChange={setPriv('shareProgress')} />
          <Toggle label="Anonymous usage analytics" desc="Helps us improve Fitness Tracker. Never sold." checked={settings.privacy.analytics} onChange={setPriv('analytics')} />
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn btn-ghost btn-sm" onClick={exportAll}><FiDownload /> Download my data (GDPR)</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setDanger('reset')}>Load demo data</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setDanger('clear')}>Clear all logs</button>
            <button className="btn btn-danger btn-sm" onClick={() => setDanger('delete')}><FiTrash2 /> Delete account</button>
          </div>
        </div>

        <form className="card form" onSubmit={submitPw}>
          <h3 className="row" style={{ gap: 8 }}><FiLock /> Change password</h3>
          {pwErr && <p className="error">{pwErr}</p>}
          <div className="field"><label htmlFor="s-cur">Current password</label><input id="s-cur" type="password" className="input" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></div>
          <div className="form-row">
            <div className="field"><label htmlFor="s-new">New password</label><input id="s-new" type="password" className="input" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></div>
            <div className="field"><label htmlFor="s-cf">Confirm</label><input id="s-cf" type="password" className="input" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></div>
          </div>
          <button className="btn btn-primary" type="submit">Update password</button>
        </form>
      </div>

      <Modal open={!!danger} onClose={() => setDanger(null)} title={{ delete: 'Delete account?', reset: 'Load demo data?', clear: 'Clear all logs?' }[danger] || ''}>
        <p className="muted">
          {danger === 'delete' && 'Your account and all your data will be permanently deleted. This cannot be undone.'}
          {danger === 'reset' && 'Your current workouts, meals and progress will be replaced with sample data.'}
          {danger === 'clear' && 'All workouts, meals and progress entries will be removed. Settings and reminders stay.'}
        </p>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 20 }}>
          <button className="btn btn-ghost" onClick={() => setDanger(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={async () => {
            if (danger === 'delete') { deleteAccount().then(() => nav('/')).catch((e) => { setDanger(null); toast(e.message); }); return; }
            try { await (danger === 'reset' ? resetData() : clearData()); toast('Done'); } catch (e) { toast(e.message); }
            setDanger(null);
          }}>Confirm</button>
        </div>
      </Modal>
    </>
  );
}
