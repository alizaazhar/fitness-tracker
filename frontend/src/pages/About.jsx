import { Link } from 'react-router-dom';
import { FiTarget, FiHeart, FiUsers, FiAward, FiArrowRight } from 'react-icons/fi';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';

const VALUES = [
  { icon: FiTarget, title: 'Clarity over clutter', text: 'Only the numbers that change your decisions, shown simply.' },
  { icon: FiHeart, title: 'Health first', text: 'Sustainable habits over quick fixes, for every body and every level.' },
  { icon: FiUsers, title: 'Community', text: 'Follow friends, share progress and learn from people who have been there.' },
  { icon: FiAward, title: 'Privacy by design', text: 'Your data is encrypted, exportable and always under your control.' },
];

const TEAM = [
  { name: 'Hassan Ali', role: 'Founder & CEO' },
  { name: 'Mariam Noor', role: 'Head of Product' },
  { name: 'Usman Tariq', role: 'Lead Engineer' },
  { name: 'Fatima Zahid', role: 'Certified Nutritionist' },
];

export default function About() {
  return (
    <>
      <PageHero eyebrow="About us" title="We help people train with purpose" sub="Fitness Tracker started in a small gym with a notebook full of numbers. Today it helps thousands of people turn effort into measurable progress." />

      <section className="section">
        <div className="container grid grid-2" style={{ gap: 48, alignItems: 'center' }}>
          <Reveal>
            <span className="eyebrow">Our story</span>
            <h2 className="section-title">From a gym notebook to a complete platform</h2>
            <p className="muted" style={{ marginBottom: 14 }}>
              Our founders were tired of switching between a workout app, a calorie counter and a spreadsheet of body measurements. Nothing showed the full picture.
            </p>
            <p className="muted">
              So we built one place for all of it: workouts, nutrition and progress, connected by analytics that actually make sense. Our mission is simple: make it effortless to see what's working.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="card" style={{ padding: 0, overflow: 'hidden', aspectRatio: '4/3', position: 'relative', transform: 'perspective(1000px) rotateY(-8deg)' }}>
              <img src="/images/about-fitness.svg" alt="Dumbbells, kettlebell and heartbeat line" className="cover-video" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section" style={{ background: 'var(--bg-2)', borderBlock: '1px solid var(--border)' }}>
        <div className="container grid grid-4">
          {[['2019', 'Founded'], ['120K+', 'Active members'], ['50+', 'Countries'], ['99.9%', 'Uptime']].map(([v, l], i) => (
            <Reveal key={l} delay={i * 0.06} className="center">
              <div className="price" style={{ color: 'var(--accent)' }}>{v}</div>
              <div className="muted">{l}</div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Reveal className="center">
            <span className="eyebrow">Our values</span>
            <h2 className="section-title">What we stand for</h2>
          </Reveal>
          <div className="grid grid-4" style={{ marginTop: 40 }}>
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.08}>
                <TiltCard style={{ height: '100%' }}>
                  <div className="feature-icon"><v.icon /></div>
                  <h3>{v.title}</h3>
                  <p className="muted">{v.text}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <Reveal className="center">
            <span className="eyebrow">Team</span>
            <h2 className="section-title">The people behind Fitness Tracker</h2>
          </Reveal>
          <div className="grid grid-4" style={{ marginTop: 40 }}>
            {TEAM.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.08}>
                <TiltCard className="center" style={{ textAlign: 'center' }}>
                  <div className="avatar lg" style={{ margin: '0 auto 14px' }}>{t.name.split(' ').map((x) => x[0]).join('')}</div>
                  <h3>{t.name}</h3>
                  <p className="muted">{t.role}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
          <div className="center" style={{ textAlign: 'center', marginTop: 48 }}>
            <Link to="/contact" className="btn btn-primary">Get in touch <FiArrowRight /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
