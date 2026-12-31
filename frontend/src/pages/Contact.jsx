import { useState } from 'react';
import { FiMail, FiPhone, FiMapPin, FiClock, FiSend } from 'react-icons/fi';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';
import { useApp } from '../context/AppContext';
import { validateEmail } from '../utils/helpers';
import { api } from '../utils/api';

const INFO = [
  { icon: FiMail, t: 'Email', d: 'support@fitnesstracker.app' },
  { icon: FiPhone, t: 'Phone', d: '+92 300 000 0000' },
  { icon: FiMapPin, t: 'Office', d: 'Shahrah-e-Faisal, Karachi' },
  { icon: FiClock, t: 'Hours', d: 'Mon–Sat, 9am – 7pm' },
];

export default function Contact() {
  const { toast } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: 'General question', message: '' });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.name.trim()) er.name = 'Please enter your name';
    if (!validateEmail(form.email)) er.email = 'Please enter a valid email';
    if (form.message.trim().length < 10) er.message = 'Message should be at least 10 characters';
    setErrors(er);
    if (Object.keys(er).length) return;
    try {
      await api.contact(form);
      setSent(true);
      toast('Message sent. We will reply within 24 hours.');
      setForm({ name: '', email: '', subject: 'General question', message: '' });
    } catch (err) { setErrors({ message: err.message }); }
  };

  return (
    <>
      <PageHero eyebrow="Contact" title="We'd love to hear from you" sub="Questions, feedback or partnership ideas: send us a message and we'll get back within a day." />
      <section className="section">
        <div className="container grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 32, alignItems: 'start' }}>
          <div className="grid" style={{ gap: 16 }}>
            {INFO.map((c, i) => (
              <Reveal key={c.t} delay={i * 0.06}>
                <TiltCard max={6} className="stat">
                  <div className="feature-icon"><c.icon /></div>
                  <div><small>{c.t}</small><strong style={{ fontSize: '1.05rem' }}>{c.d}</strong></div>
                </TiltCard>
              </Reveal>
            ))}
            <Reveal>
              <div className="card" style={{ padding: 0, overflow: 'hidden', height: 220 }}>
                <iframe title="Office location" width="100%" height="100%" style={{ border: 0, filter: 'grayscale(.6)' }} loading="lazy"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=67.05%2C24.85%2C67.12%2C24.89&layer=mapnik" />
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <form className="card form" onSubmit={submit} noValidate>
              <h3 style={{ fontSize: '1.4rem' }}>Send a message</h3>
              {sent && <p style={{ color: 'var(--accent)' }}>Thanks! Your message has been received.</p>}
              <div className="form-row">
                <div className="field"><label htmlFor="c-name">Name</label><input id="c-name" className="input" value={form.name} onChange={set('name')} />{errors.name && <span className="error">{errors.name}</span>}</div>
                <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" type="email" className="input" value={form.email} onChange={set('email')} />{errors.email && <span className="error">{errors.email}</span>}</div>
              </div>
              <div className="field"><label htmlFor="c-sub">Subject</label>
                <select id="c-sub" className="input" value={form.subject} onChange={set('subject')}>
                  {['General question', 'Technical issue', 'Billing', 'Partnership', 'Feedback'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field"><label htmlFor="c-msg">Message</label><textarea id="c-msg" className="input" value={form.message} onChange={set('message')} />{errors.message && <span className="error">{errors.message}</span>}</div>
              <button className="btn btn-primary" type="submit"><FiSend /> Send message</button>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
