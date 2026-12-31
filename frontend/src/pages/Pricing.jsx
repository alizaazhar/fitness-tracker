import { Link } from 'react-router-dom';
import { FiCheck } from 'react-icons/fi';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';

const PLANS = [
  { name: 'Starter', price: '$0', period: 'forever', features: ['Unlimited workout logs', 'Nutrition tracking', 'Basic progress charts', 'Mobile access'], cta: 'Start free' },
  { name: 'Pro', price: '$7', period: 'per month', featured: true, features: ['Everything in Starter', 'Advanced analytics', 'PDF & CSV reports', 'Unlimited reminders', 'Priority support'], cta: 'Go Pro' },
  { name: 'Coach', price: '$19', period: 'per month', features: ['Everything in Pro', 'Manage up to 25 clients', 'Shared programs', 'Client progress reports'], cta: 'Contact sales' },
];

export default function Pricing() {
  return (
    <>
      <PageHero eyebrow="Pricing" title="Simple plans, no surprises" sub="Start free and upgrade when you need deeper insights." />
      <section className="section">
        <div className="container grid grid-3" style={{ alignItems: 'stretch' }}>
          {PLANS.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.1}>
              <div className={`card price-card ${p.featured ? 'featured' : ''}`} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <div className="row between"><h3>{p.name}</h3>{p.featured && <span className="badge accent">Most popular</span>}</div>
                <div style={{ margin: '14px 0' }}><span className="price">{p.price}</span> <span className="muted">/ {p.period}</span></div>
                <ul className="check-list" style={{ flex: 1 }}>{p.features.map((f) => <li key={f}><FiCheck /> {f}</li>)}</ul>
                <Link to={p.name === 'Coach' ? '/contact' : '/register'} className={`btn ${p.featured ? 'btn-primary' : 'btn-ghost'}`}>{p.cta}</Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
