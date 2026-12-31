import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts';
import { FiActivity, FiZap, FiTrendingDown, FiTarget, FiArrowRight, FiCheckCircle, FiClock, FiPlus } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { ChartCard, axisProps, tooltipProps, MACRO_COLORS } from '../../components/charts';
import { daysAgo, todayISO, mealTotals, shortDate, fmtDate, showWeight, timeAgo } from '../../utils/helpers';

const item = { hidden: { opacity: 0, y: 30, rotateX: 25 }, show: (i) => ({ opacity: 1, y: 0, rotateX: 0, transition: { delay: i * 0.06, duration: 0.5 } }) };

export default function Dashboard() {
  const { user, data, settings, completeWorkout } = useApp();
  const { workouts, meals, progress, goals, reminders, notifications } = data;
  const units = settings.units;

  const weekStart = daysAgo(6);
  const weekWorkouts = workouts.filter((w) => w.date >= weekStart && w.completed);
  const today = todayISO();
  const todayTotals = meals.filter((m) => m.date === today).map(mealTotals)
    .reduce((a, t) => ({ calories: a.calories + t.calories, protein: a.protein + t.protein, carbs: a.carbs + t.carbs, fat: a.fat + t.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  const sortedProgress = [...progress].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sortedProgress.at(-1);
  const first = sortedProgress[0];
  const weightChange = latest && first ? latest.weight - first.weight : 0;

  const weightSeries = sortedProgress.map((p) => ({ date: shortDate(p.date), weight: units === 'imperial' ? +(p.weight * 2.20462).toFixed(1) : p.weight }));
  const macroData = [
    { name: 'Protein', value: Math.round(todayTotals.protein), color: MACRO_COLORS.protein },
    { name: 'Carbs', value: Math.round(todayTotals.carbs), color: MACRO_COLORS.carbs },
    { name: 'Fat', value: Math.round(todayTotals.fat), color: MACRO_COLORS.fat },
  ];
  const recent = [...workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const pending = workouts.find((w) => !w.completed);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const stats = [
    { icon: FiActivity, label: 'Workouts this week', value: `${weekWorkouts.length} / ${goals.workoutsPerWeek}`, pct: weekWorkouts.length / goals.workoutsPerWeek },
    { icon: FiZap, label: 'Calories today', value: `${Math.round(todayTotals.calories)} kcal`, pct: todayTotals.calories / goals.calories },
    { icon: FiTrendingDown, label: 'Current weight', value: latest ? showWeight(latest.weight, units) : '-', sub: `${weightChange > 0 ? '+' : ''}${showWeight(weightChange, units)} since start` },
    { icon: FiTarget, label: 'Target weight', value: showWeight(goals.targetWeight, units), sub: latest ? `${showWeight(Math.abs(latest.weight - goals.targetWeight), units)} to go` : '' },
  ];

  return (
    <>
      <div className="page-head row between">
        <div>
          <h1>{greet}, {user.name.split(' ')[0]} 👋</h1>
          <p className="muted">Here's an overview of your fitness journey · {fmtDate(today)}</p>
        </div>
        <div className="row">
          <Link to="/app/nutrition" className="btn btn-ghost btn-sm"><FiPlus /> Log meal</Link>
          <Link to="/app/workouts" className="btn btn-primary btn-sm"><FiPlus /> New workout</Link>
        </div>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        {stats.map((s, i) => (
          <motion.div key={s.label} className="card" custom={i} variants={item} initial="hidden" animate="show" style={{ transformPerspective: 900 }}>
            <div className="stat">
              <div className="feature-icon"><s.icon /></div>
              <div><small>{s.label}</small><strong>{s.value}</strong></div>
            </div>
            {s.pct != null ? (
              <div className="progress-bar" style={{ marginTop: 14 }}><div style={{ width: `${Math.min(100, s.pct * 100)}%` }} /></div>
            ) : <small className="muted" style={{ display: 'block', marginTop: 10 }}>{s.sub}</small>}
          </motion.div>
        ))}
      </div>

      {pending && (
        <motion.div className="card row between" style={{ marginBottom: 20, borderColor: 'color-mix(in srgb, var(--accent) 40%, var(--border))' }} initial={{ opacity: 0, rotateX: -30 }} animate={{ opacity: 1, rotateX: 0 }}>
          <div className="row"><div className="feature-icon" style={{ margin: 0 }}><FiClock /></div>
            <div><strong>Up next: {pending.name}</strong><div className="muted" style={{ fontSize: '.88rem' }}>{pending.exercises.length} exercises · {pending.duration} min · {pending.category}</div></div>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => completeWorkout(pending)}><FiCheckCircle /> Mark complete</button>
        </motion.div>
      )}

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', marginBottom: 20 }}>
        <ChartCard title="Weight trend" sub={`Last ${weightSeries.length} entries`} action={<Link to="/app/progress" className="badge accent">Details</Link>}>
          <ResponsiveContainer>
            <AreaChart data={weightSeries} margin={{ left: -20, right: 8 }}>
              <defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b6f23f" stopOpacity={0.35} /><stop offset="100%" stopColor="#b6f23f" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axisProps} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} {...axisProps} />
              <Tooltip {...tooltipProps} />
              <Area type="monotone" dataKey="weight" stroke="#b6f23f" strokeWidth={2.5} fill="url(#wg)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Today's macros" sub={`${Math.round(todayTotals.calories)} / ${goals.calories} kcal`} action={<Link to="/app/nutrition" className="badge accent">Log food</Link>}>
          {todayTotals.calories === 0 ? <div className="empty">Nothing logged today yet.</div> : (
            <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 12 }}>
              <ResponsiveContainer width="55%">
                <PieChart>
                  <Pie data={macroData} dataKey="value" innerRadius="60%" outerRadius="90%" paddingAngle={3} stroke="none">
                    {macroData.map((m) => <Cell key={m.name} fill={m.color} />)}
                  </Pie>
                  <Tooltip {...tooltipProps} formatter={(v) => `${v} g`} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ flex: 1, display: 'grid', gap: 12 }}>
                {macroData.map((m) => (
                  <div key={m.name}>
                    <div className="row between" style={{ fontSize: '.88rem' }}><span><span style={{ display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: m.color, marginRight: 8 }} />{m.name}</span><strong>{m.value} g</strong></div>
                    <div className="progress-bar" style={{ marginTop: 4 }}><div style={{ width: `${Math.min(100, (m.value / goals[m.name.toLowerCase()]) * 100)}%`, background: m.color }} /></div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </ChartCard>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <div className="card" style={{ gridColumn: 'span 1' }}>
          <div className="row between"><h3>Recent workouts</h3><Link to="/app/workouts" className="muted row" style={{ gap: 4, fontSize: '.85rem' }}>View all <FiArrowRight /></Link></div>
          {recent.map((w) => (
            <div key={w.id} className="list-item">
              <div className="feature-icon" style={{ margin: 0, width: 40, height: 40, fontSize: '1.1rem' }}><FiActivity /></div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{w.name}</strong>
                <div className="muted" style={{ fontSize: '.82rem' }}>{fmtDate(w.date)} · {w.duration} min · {w.exercises.length} exercises</div>
              </div>
              <span className={`badge ${w.completed ? 'accent' : 'blue'}`}>{w.completed ? 'Done' : 'Planned'}</span>
            </div>
          ))}
        </div>
        <div className="grid" style={{ gap: 20 }}>
          <div className="card">
            <div className="row between"><h3>Upcoming reminders</h3><Link to="/app/reminders" className="muted" style={{ fontSize: '.85rem' }}>Manage</Link></div>
            {reminders.filter((r) => r.enabled).slice(0, 3).map((r) => (
              <div key={r.id} className="list-item"><FiClock color="var(--accent)" /><div style={{ flex: 1 }}><strong>{r.title}</strong><div className="muted" style={{ fontSize: '.82rem' }}>{r.days.join(', ')} at {r.time}</div></div><span className="badge">{r.type}</span></div>
            ))}
          </div>
          <div className="card">
            <div className="row between"><h3>Latest activity</h3><Link to="/app/notifications" className="muted" style={{ fontSize: '.85rem' }}>All</Link></div>
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="list-item"><div style={{ flex: 1 }}>{n.text}</div><small className="muted">{timeAgo(n.date)}</small></div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
