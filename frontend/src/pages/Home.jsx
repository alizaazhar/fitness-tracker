import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FiActivity, FiCoffee, FiTrendingUp, FiBarChart2, FiBell, FiDownload, FiArrowRight, FiCheck, FiUserPlus, FiEdit3,
  FiZap, FiHeart, FiTarget, FiWind, FiAward, FiSmartphone, FiShield, FiStar, FiPlus,
} from 'react-icons/fi';
import HeroVideo, { GYM } from '../components/HeroVideo';
import VideoBand from '../components/VideoBand';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';
import CountUp from '../components/CountUp';
import { useApp } from '../context/AppContext';

const FEATURES = [
  { icon: FiActivity, title: 'Workout tracking', text: 'Build routines with exercises, sets, reps and weights. Organise with categories and tags.' },
  { icon: FiCoffee, title: 'Nutrition logging', text: 'Log breakfast, lunch, dinner and snacks with calories and macros.' },
  { icon: FiTrendingUp, title: 'Progress tracking', text: 'Record weight, body measurements and personal records over time.' },
  { icon: FiBarChart2, title: 'Smart analytics', text: 'Charts for lifting progress, workout frequency and calorie trends.' },
  { icon: FiBell, title: 'Reminders & alerts', text: 'Get nudged for workouts, meals and goals so you stay consistent.' },
  { icon: FiDownload, title: 'Reports & export', text: 'Download your progress and nutrition reports as PDF or CSV.' },
];

const STEPS = [
  { icon: FiUserPlus, n: '01', title: 'Create your account', text: 'Sign up free and set your goals and units.' },
  { icon: FiEdit3, n: '02', title: 'Log workouts and meals', text: 'Add sessions and food in a few taps.' },
  { icon: FiTrendingUp, n: '03', title: 'Watch your progress', text: 'See trends and keep improving each week.' },
];

const CATEGORIES = [
  { icon: FiZap, name: 'Strength', text: 'Build muscle and power', hue: '#b6f23f' },
  { icon: FiHeart, name: 'Cardio', text: 'Run, cycle, endure', hue: '#f472b6' },
  { icon: FiActivity, name: 'HIIT', text: 'Short, intense bursts', hue: '#f59e0b' },
  { icon: FiWind, name: 'Mobility', text: 'Move better, recover faster', hue: '#38bdf8' },
  { icon: FiTarget, name: 'Sports', text: 'Train for your game', hue: '#a78bfa' },
];

const TESTIMONIALS = [
  { name: 'Ayesha K.', role: 'Powerlifter', text: 'I finally see my squat and bench trending up on one chart. The PDF reports are perfect for my coach.' },
  { name: 'Bilal A.', role: 'Marathon runner', text: 'Reminders keep my training consistent, and the nutrition view showed I was low on carbs before long runs.' },
  { name: 'Sara M.', role: 'Yoga instructor', text: 'Clean, fast and works great on my phone. Tags make planning my classes simple.' },
];

const PLANS = [
  { name: 'Starter', price: '$0', note: 'Free forever', items: ['Workout & nutrition logs', 'Basic charts'] },
  { name: 'Pro', price: '$7', note: 'per month', items: ['Advanced analytics', 'PDF & CSV reports', 'Unlimited reminders'], featured: true },
  { name: 'Coach', price: '$19', note: 'per month', items: ['Up to 25 clients', 'Shared programs'] },
];

const FAQ = [
  ['Is it free to use?', 'Yes. The Starter plan is free forever and includes workout, nutrition and progress tracking.'],
  ['Does it work on my phone?', 'Yes. The app is fully responsive on phones, tablets and desktops.'],
  ['Can I export my data?', 'Yes. Download reports as PDF or CSV from the Reports page at any time.'],
  ['Is my data private?', 'Yes. Your data is encrypted and only visible to you unless you choose to share it.'],
];

const word = {
  hidden: { opacity: 0, y: 40, rotateX: -70 },
  show: (i) => ({ opacity: 1, y: 0, rotateX: 0, transition: { delay: 0.1 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] } }),
};

const Head = ({ eyebrow, title, sub }) => (
  <Reveal className="center" style={{ marginBottom: 40 }}>
    <span className="eyebrow">{eyebrow}</span>
    <h2 className="section-title">{title}</h2>
    {sub && <p className="section-sub center">{sub}</p>}
  </Reveal>
);

export default function Home() {
  const { user } = useApp();
  const headline = ['Train', 'smarter.', 'Track', 'everything.'];
  const cta = user ? '/app' : '/register';

  return (
    <>
      {/* HERO */}
      <section className="hero">
        <HeroVideo local="/videos/hero.mp4" id={GYM.hero} />
        <div className="hero-overlay" />
        <div className="container hero-grid">
          <div>
            <h1 style={{ perspective: 800 }}>
              {headline.map((w, i) => (
                <motion.span key={w} custom={i} variants={word} initial="hidden" animate="show"
                  className={i % 2 ? 'hl' : ''} style={{ display: 'inline-block', marginRight: '0.25em', transformOrigin: 'bottom' }}>{w}</motion.span>
              ))}
            </h1>
            <motion.p className="lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              Workouts, meals and progress in one place.
            </motion.p>
            <motion.div className="row" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.75 }}>
              <Link to={cta} className="btn btn-primary">{user ? 'Open dashboard' : 'Get started'} <FiArrowRight /></Link>
              <Link to="/features" className="btn btn-ghost">Learn more</Link>
            </motion.div>
          </div>
          <div className="hero-canvas" />
        </div>
      </section>

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].flatMap((k) => ['STRENGTH', 'CARDIO', 'HIIT', 'NUTRITION', 'MOBILITY', 'PROGRESS', 'RECOVERY', 'ANALYTICS'].map((t) => (
            <span key={t + k}>{t} <b style={{ marginLeft: 48, marginRight: 0 }}>✦</b></span>
          )))}
        </div>
      </div>

      {/* STATS */}
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="container">
          <div className="stats-band">
            {[[120, 'K+', 'Active members'], [2.4, 'M', 'Workouts logged', 1], [5, 'M+', 'Meals tracked'], [4.9, '★', 'Average rating', 1]].map(([n, s, l, d], i) => (
              <Reveal key={l} delay={i * 0.08} className="stat-big">
                <strong><CountUp to={n} suffix={s} decimals={d || 0} /></strong>
                <span>{l}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <Head eyebrow="Features" title="Everything you need to reach your goals" sub="One app for the gym floor, the kitchen and the mirror." />
          <div className="grid grid-3">
            {FEATURES.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06}>
                <TiltCard style={{ height: '100%' }}>
                  <div className="feature-icon"><f.icon /></div>
                  <h3>{f.title}</h3>
                  <p className="muted">{f.text}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* VIDEO BAND */}
      <VideoBand id={GYM.burpees}>
        <Reveal className="center">
          <span className="eyebrow">Built for the gym floor</span>
          <h2 className="section-title" style={{ color: '#fff' }}>Every rep counts. Now it is counted.</h2>
          <div className="row vb-stats" style={{ justifyContent: 'center', gap: 48, marginTop: 24 }}>
            {[['3', 'taps to log a set'], ['50+', 'charts & reports'], ['24/7', 'access on any device']].map(([n, l]) => (
              <div key={l}><strong>{n}</strong><span>{l}</span></div>
            ))}
          </div>
        </Reveal>
      </VideoBand>

      {/* HOW IT WORKS */}
      <section className="section" style={{ background: 'var(--bg-2)', borderBlock: '1px solid var(--border)' }}>
        <div className="container">
          <Head eyebrow="How it works" title="Get started in three simple steps" />
          <div className="grid grid-3 steps">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.12}>
                <div className="card step-card">
                  <div className="step-badge"><s.icon /></div>
                  <div className="step-num">{s.n}</div>
                  <h3>{s.title}</h3>
                  <p className="muted">{s.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* DASHBOARD SHOWCASE */}
      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: 'center', gap: 56 }}>
          <Reveal>
            <span className="eyebrow">Dashboard</span>
            <h2 className="section-title">Your whole journey on one screen</h2>
            <p className="muted">Recent workouts, today's calories, weight trend and reminders, updated the moment you log something.</p>
            <ul className="check-list">
              {['Recent workouts and meals', 'Weight and macro charts', 'Goals and weekly targets', 'Works on phone and desktop'].map((t) => <li key={t}><FiCheck /> {t}</li>)}
            </ul>
            <Link to={cta} className="btn btn-primary">Try the dashboard <FiArrowRight /></Link>
          </Reveal>
          <Reveal delay={0.15}><DashboardMock /></Reveal>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section" style={{ background: 'var(--bg-2)', borderBlock: '1px solid var(--border)' }}>
        <div className="container">
          <Head eyebrow="Training styles" title="Whatever your style, we've got you" sub="Categorise every workout and see how your training is balanced." />
          <div className="grid cat-grid">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.name} delay={i * 0.07}>
                <Link to="/programs">
                  <TiltCard className="cat-card" style={{ '--hue': c.hue }}>
                    <div className="cat-icon"><c.icon /></div>
                    <h3>{c.name}</h3>
                    <p className="muted">{c.text}</p>
                    <span className="cat-link">Explore <FiArrowRight /></span>
                  </TiltCard>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* NUTRITION */}
      <section className="section">
        <div className="container grid grid-2" style={{ alignItems: 'center', gap: 56 }}>
          <Reveal><NutritionMock /></Reveal>
          <Reveal delay={0.15}>
            <span className="eyebrow">Nutrition</span>
            <h2 className="section-title">Know exactly what you eat</h2>
            <p className="muted">Log meals by type, add quantities and see calories, protein, carbs and fat against your daily goals.</p>
            <ul className="check-list">
              {['Breakfast, lunch, dinner and snacks', 'Built-in food library', 'Macro and calorie trends'].map((t) => <li key={t}><FiCheck /> {t}</li>)}
            </ul>
            <Link to="/features" className="btn btn-ghost">See all features <FiArrowRight /></Link>
          </Reveal>
        </div>
      </section>

      {/* PROGRESS */}
      <section className="section" style={{ background: 'var(--bg-2)', borderBlock: '1px solid var(--border)' }}>
        <div className="container grid grid-2" style={{ alignItems: 'center', gap: 56 }}>
          <Reveal>
            <span className="eyebrow">Progress</span>
            <h2 className="section-title">See your results, not just numbers</h2>
            <p className="muted">Track weight, body measurements and personal records. Graphs show how far you've come.</p>
            <ul className="check-list">
              {['Body weight and measurements', 'Lift maxes and run times', 'Weekly and monthly trends'].map((t) => <li key={t}><FiCheck /> {t}</li>)}
            </ul>
          </Reveal>
          <Reveal delay={0.15}><ProgressMock /></Reveal>
        </div>
      </section>

      {/* WHY US */}
      <section className="section">
        <div className="container">
          <div className="grid grid-4">
            {[[FiSmartphone, 'Mobile ready', 'Responsive on every screen'], [FiShield, 'Private & secure', 'Encrypted, GDPR-ready'], [FiDownload, 'Own your data', 'Export PDF and CSV'], [FiAward, 'Goal focused', 'Targets and achievements']].map(([I, t, d], i) => (
              <Reveal key={t} delay={i * 0.06}>
                <div className="card stat"><div className="feature-icon"><I /></div><div><strong style={{ fontSize: '1.05rem' }}>{t}</strong><small>{d}</small></div></div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section" style={{ background: 'var(--bg-2)', borderBlock: '1px solid var(--border)' }}>
        <div className="container">
          <Head eyebrow="Testimonials" title="Loved by athletes of every level" />
          <div className="grid grid-3">
            {TESTIMONIALS.map((t, i) => (
              <Reveal key={t.name} delay={i * 0.1}>
                <TiltCard max={6} style={{ height: '100%' }}>
                  <div className="row" style={{ gap: 2, color: 'var(--warn)', marginBottom: 12 }}>{[...Array(5)].map((_, k) => <FiStar key={k} fill="currentColor" />)}</div>
                  <p className="quote">“{t.text}”</p>
                  <div className="row" style={{ marginTop: 20 }}>
                    <div className="avatar">{t.name[0]}</div>
                    <div><strong>{t.name}</strong><div className="muted" style={{ fontSize: '.85rem' }}>{t.role}</div></div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING TEASER */}
      <section className="section">
        <div className="container">
          <Head eyebrow="Pricing" title="Simple plans for everyone" />
          <div className="grid grid-3" style={{ alignItems: 'stretch' }}>
            {PLANS.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.1}>
                <div className={`card price-card ${p.featured ? 'featured' : ''}`} style={{ height: '100%' }}>
                  <div className="row between"><h3>{p.name}</h3>{p.featured && <span className="badge accent">Popular</span>}</div>
                  <div style={{ margin: '10px 0' }}><span className="price" style={{ fontSize: '2.1rem' }}>{p.price}</span> <span className="muted">{p.note}</span></div>
                  <ul className="check-list" style={{ margin: '10px 0 0' }}>{p.items.map((x) => <li key={x}><FiCheck /> {x}</li>)}</ul>
                </div>
              </Reveal>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 28 }}><Link to="/pricing" className="btn btn-ghost">Compare plans <FiArrowRight /></Link></div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background: 'var(--bg-2)', borderBlock: '1px solid var(--border)' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <Head eyebrow="FAQ" title="Questions? Answered." />
          <div style={{ display: 'grid', gap: 12 }}>
            {FAQ.map(([q, a], i) => (
              <Reveal key={q} delay={i * 0.05}><details className="faq"><summary>{q} <FiPlus /></summary><p>{a}</p></details></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <VideoBand id={GYM.squats}>
        <Reveal className="center">
          <h2 className="section-title" style={{ color: '#fff' }}>Ready to start your journey?</h2>
          <p style={{ color: '#c4ccd8', marginBottom: 22 }}>Free forever. No credit card needed.</p>
          <Link to={cta} className="btn btn-primary">Create free account <FiArrowRight /></Link>
        </Reveal>
      </VideoBand>
    </>
  );
}

function DashboardMock() {
  const bars = [40, 62, 55, 78, 66, 88, 72];
  return (
    <motion.div className="card" style={{ transformPerspective: 1200 }} whileHover={{ rotateY: -6, rotateX: 4 }} initial={{ rotateY: -12, rotateX: 6 }} animate={{ rotateY: -12, rotateX: 6 }}>
      <div className="row between" style={{ marginBottom: 16 }}><strong>This week</strong><span className="badge accent">+12% volume</span></div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 20 }}>
        {[['5', 'Workouts'], ['2,240', 'kcal / day'], ['-0.6', 'kg']].map(([v, l]) => (
          <div key={l} style={{ background: 'var(--surface-2)', borderRadius: 12, padding: 12 }}>
            <strong style={{ fontFamily: 'var(--font-head)', fontSize: '1.2rem' }}>{v}</strong><div className="muted" style={{ fontSize: '.75rem' }}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 140 }}>
        {bars.map((h, i) => (
          <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.6 }}
            style={{ flex: 1, borderRadius: '8px 8px 4px 4px', background: i === 5 ? 'var(--accent)' : 'color-mix(in srgb, var(--accent) 35%, var(--surface-2))' }} />
        ))}
      </div>
      <div className="row between muted" style={{ fontSize: '.75rem', marginTop: 8 }}>{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i}>{d}</span>)}</div>
    </motion.div>
  );
}

function NutritionMock() {
  const r = 62, c = 2 * Math.PI * r;
  const macros = [['Protein', 109, 150, '#38bdf8'], ['Carbs', 165, 250, '#b6f23f'], ['Fat', 33, 70, '#f59e0b']];
  return (
    <div className="card" style={{ transform: 'perspective(1200px) rotateY(10deg) rotateX(4deg)' }}>
      <div className="row between"><strong>Today</strong><span className="badge accent">Goal 2,300 kcal</span></div>
      <div className="row" style={{ gap: 28, marginTop: 20, flexWrap: 'nowrap' }}>
        <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
          <circle cx="75" cy="75" r={r} stroke="var(--surface-2)" strokeWidth="14" fill="none" />
          <motion.circle cx="75" cy="75" r={r} stroke="#b6f23f" strokeWidth="14" fill="none" strokeLinecap="round" transform="rotate(-90 75 75)"
            strokeDasharray={c} initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * 0.4 }} viewport={{ once: true }} transition={{ duration: 1.4 }} />
          <text x="75" y="72" textAnchor="middle" fill="var(--text)" fontSize="24" fontWeight="800" fontFamily="Sora">1,383</text>
          <text x="75" y="92" textAnchor="middle" fill="var(--muted)" fontSize="11">kcal eaten</text>
        </svg>
        <div style={{ flex: 1, display: 'grid', gap: 14 }}>
          {macros.map(([n, v, g, col]) => (
            <div key={n}>
              <div className="row between" style={{ fontSize: '.85rem' }}><span>{n}</span><strong>{v} / {g} g</strong></div>
              <div className="progress-bar" style={{ marginTop: 4 }}><motion.div initial={{ width: 0 }} whileInView={{ width: `${(v / g) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1 }} style={{ background: col }} /></div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 20, display: 'grid', gap: 8 }}>
        {[['Breakfast', 'Oats, banana', 420], ['Lunch', 'Chicken, rice', 640]].map(([m, f, k]) => (
          <div key={m} className="row between" style={{ background: 'var(--surface-2)', borderRadius: 10, padding: '10px 14px', fontSize: '.88rem' }}>
            <span><strong>{m}</strong> <span className="muted">· {f}</span></span><span className="muted">{k} kcal</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressMock() {
  const pts = [82, 81.6, 81.1, 80.9, 80.2, 79.8, 79.1, 78.7, 78.4];
  const W = 460, H = 200, min = 77.5, max = 82.5;
  const xy = pts.map((v, i) => [30 + (i * (W - 60)) / (pts.length - 1), 20 + ((max - v) / (max - min)) * (H - 50)]);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
  return (
    <div className="card" style={{ transform: 'perspective(1200px) rotateY(-10deg) rotateX(4deg)' }}>
      <div className="row between"><strong>Body weight</strong><span className="badge accent">-3.6 kg</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ marginTop: 10 }} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <line key={i} x1="30" x2={W - 30} y1={20 + i * 50} y2={20 + i * 50} stroke="var(--border)" />)}
        <motion.path d={`${d} L${xy.at(-1)[0]},${H - 30} L${xy[0][0]},${H - 30} Z`} fill="#b6f23f" initial={{ opacity: 0 }} whileInView={{ opacity: 0.12 }} viewport={{ once: true }} transition={{ delay: 1 }} />
        <motion.path d={d} fill="none" stroke="#b6f23f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6 }} />
        {xy.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="var(--surface)" stroke="#b6f23f" strokeWidth="2.5" />)}
      </svg>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 10 }}>
        {[['Waist', '-4.0 cm'], ['Bench max', '80 kg'], ['5K time', '28:12']].map(([l, v]) => (
          <div key={l} style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 10 }}><div className="muted" style={{ fontSize: '.72rem' }}>{l}</div><strong>{v}</strong></div>
        ))}
      </div>
    </div>
  );
}
