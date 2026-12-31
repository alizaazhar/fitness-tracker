import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import TiltCard from '../components/TiltCard';

const PROGRAMS = [
  { name: 'Beginner Strength', cat: 'Strength', weeks: 8, level: 'Beginner', desc: 'Learn the big lifts with a simple 3-day full-body plan.' },
  { name: 'Hypertrophy Split', cat: 'Strength', weeks: 12, level: 'Intermediate', desc: 'Push / pull / legs split focused on muscle growth.' },
  { name: 'Couch to 5K', cat: 'Cardio', weeks: 9, level: 'Beginner', desc: 'Walk-run intervals that build up to a full 5K.' },
  { name: 'Half Marathon Prep', cat: 'Cardio', weeks: 14, level: 'Advanced', desc: 'Tempo, interval and long runs to race 21K.' },
  { name: '20-Min HIIT Burn', cat: 'HIIT', weeks: 6, level: 'Intermediate', desc: 'Short, intense sessions you can do anywhere.' },
  { name: 'Daily Mobility', cat: 'Mobility', weeks: 4, level: 'Beginner', desc: '15-minute flows for hips, spine and shoulders.' },
];
const CATS = ['All', 'Strength', 'Cardio', 'HIIT', 'Mobility'];

export default function Programs() {
  const [cat, setCat] = useState('All');
  const list = PROGRAMS.filter((p) => cat === 'All' || p.cat === cat);
  return (
    <>
      <PageHero eyebrow="Programs" title="Structured plans for every goal" sub="Pick a program, add it to your workouts and track every session in your dashboard." />
      <section className="section">
        <div className="container">
          <div className="chips" style={{ marginBottom: 28 }} role="tablist">
            {CATS.map((c) => <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)} role="tab" aria-selected={cat === c}>{c}</button>)}
          </div>
          <div className="grid grid-3">
            {list.map((p, i) => (
              <Reveal key={p.name} delay={i * 0.06}>
                <TiltCard style={{ height: '100%' }}>
                  <div className="row between" style={{ marginBottom: 14 }}>
                    <span className="badge accent">{p.cat}</span><span className="badge">{p.level}</span>
                  </div>
                  <h3>{p.name}</h3>
                  <p className="muted">{p.desc}</p>
                  <div className="row muted" style={{ margin: '16px 0', fontSize: '.88rem' }}>
                    <span className="row" style={{ gap: 6 }}><FiClock /> {p.weeks} weeks</span>
                    <span className="row" style={{ gap: 6 }}><FiTrendingUp /> Progress tracked</span>
                  </div>
                  <Link to="/app/workouts" className="btn btn-ghost btn-sm">Start program <FiArrowRight /></Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
