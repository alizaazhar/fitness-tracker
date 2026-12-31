import { useMemo, useState } from 'react';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { ChartCard, axisProps, tooltipProps, MACRO_COLORS } from '../../components/charts';
import { shortDate, mealTotals, workoutVolume, fmtDate, KG_TO_LB, daysAgo } from '../../utils/helpers';
import { CATEGORIES } from '../../data/seed';

const CAT_COLORS = ['#b6f23f', '#38bdf8', '#f59e0b', '#f472b6', '#a78bfa'];

export default function Analytics() {
  const [tab, setTab] = useState('workouts');
  return (
    <>
      <div className="page-head">
        <h1>Analytics</h1>
        <p className="muted">Charts and insights from your workouts and nutrition.</p>
      </div>
      <div className="chips" style={{ marginBottom: 20 }} role="tablist">
        <button role="tab" aria-selected={tab === 'workouts'} className={`chip ${tab === 'workouts' ? 'active' : ''}`} onClick={() => setTab('workouts')}>Workout analytics</button>
        <button role="tab" aria-selected={tab === 'nutrition'} className={`chip ${tab === 'nutrition' ? 'active' : ''}`} onClick={() => setTab('nutrition')}>Nutrition analytics</button>
      </div>
      {tab === 'workouts' ? <WorkoutAnalytics /> : <NutritionAnalytics />}
    </>
  );
}

function WorkoutAnalytics() {
  const { data, settings } = useApp();
  const imperial = settings.units === 'imperial';
  const done = data.workouts.filter((w) => w.completed);
  const exerciseNames = useMemo(() => [...new Set(done.flatMap((w) => w.exercises.filter((e) => +e.weight > 0).map((e) => e.name)))].sort(), [done]);
  const [exercise, setExercise] = useState(exerciseNames[0] || '');

  // Lift progression for selected exercise (heaviest weight per session)
  const liftSeries = done
    .filter((w) => w.exercises.some((e) => e.name === exercise))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((w) => {
      const kg = Math.max(...w.exercises.filter((e) => e.name === exercise).map((e) => +e.weight || 0));
      return { date: shortDate(w.date), weight: imperial ? +(kg * KG_TO_LB).toFixed(1) : kg };
    });

  // Frequency per week (last 8 weeks)
  const weeks = [...Array(8)].map((_, i) => {
    const end = daysAgo(i * 7);
    const start = daysAgo(i * 7 + 6);
    const ws = done.filter((w) => w.date >= start && w.date <= end);
    return { week: shortDate(start), workouts: ws.length, minutes: ws.reduce((s, w) => s + +w.duration, 0) };
  }).reverse();

  const byCategory = CATEGORIES.map((c) => ({ name: c, value: done.filter((w) => w.category === c).length })).filter((x) => x.value);
  const volume = [...done].sort((a, b) => a.date.localeCompare(b.date)).slice(-14).map((w) => ({ date: shortDate(w.date), volume: Math.round(imperial ? workoutVolume(w) * KG_TO_LB : workoutVolume(w)) }));

  const history = done.flatMap((w) => w.exercises.map((e) => ({ ...e, date: w.date, workout: w.name }))).sort((a, b) => b.date.localeCompare(a.date));
  const totalMin = done.reduce((s, w) => s + +w.duration, 0);

  return (
    <div className="grid" style={{ gap: 20 }}>
      <div className="grid grid-4">
        {[['Total workouts', done.length], ['Hours trained', (totalMin / 60).toFixed(1)], ['Avg / week', (weeks.reduce((s, w) => s + w.workouts, 0) / 8).toFixed(1)], ['Exercises tracked', exerciseNames.length]].map(([l, v]) => (
          <div key={l} className="card"><small className="muted">{l}</small><div className="price" style={{ fontSize: '2rem' }}>{v}</div></div>
        ))}
      </div>

      <ChartCard title="Lifting progress" sub={`Heaviest set per session (${imperial ? 'lb' : 'kg'})`} height={300}
        action={<select className="input" style={{ width: 'auto' }} value={exercise} onChange={(e) => setExercise(e.target.value)} aria-label="Exercise">{exerciseNames.map((n) => <option key={n}>{n}</option>)}</select>}>
        <ResponsiveContainer>
          <LineChart data={liftSeries} margin={{ left: -10, right: 10 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" {...axisProps} /><YAxis domain={['auto', 'auto']} {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Line type="monotone" dataKey="weight" name={exercise} stroke="#b6f23f" strokeWidth={3} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <ChartCard title="Workout frequency" sub="Sessions per week, last 8 weeks">
          <ResponsiveContainer>
            <BarChart data={weeks} margin={{ left: -20 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="week" {...axisProps} /><YAxis allowDecimals={false} {...axisProps} />
              <Tooltip {...tooltipProps} />
              <ReferenceLine y={data.goals.workoutsPerWeek} stroke="#38bdf8" strokeDasharray="5 5" label={{ value: 'Goal', fill: '#38bdf8', fontSize: 11, position: 'insideTopRight' }} />
              <Bar dataKey="workouts" fill="#b6f23f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Training mix" sub="Completed workouts by category">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="85%" paddingAngle={3} stroke="none">
                {byCategory.map((c, i) => <Cell key={c.name} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
              </Pie>
              <Tooltip {...tooltipProps} /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Training volume" sub={`Sets × reps × weight per session (${imperial ? 'lb' : 'kg'})`}>
        <ResponsiveContainer>
          <AreaChart data={volume} margin={{ left: 0, right: 10 }}>
            <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38bdf8" stopOpacity={0.4} /><stop offset="100%" stopColor="#38bdf8" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" {...axisProps} /><YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Area type="monotone" dataKey="volume" stroke="#38bdf8" strokeWidth={2} fill="url(#vg)" />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>Exercise history</h3>
        <div className="table-wrap" style={{ maxHeight: 360, overflowY: 'auto' }}>
          <table className="table">
            <thead><tr><th>Date</th><th>Workout</th><th>Exercise</th><th>Sets × Reps</th><th>Weight</th></tr></thead>
            <tbody>{history.slice(0, 60).map((h, i) => (
              <tr key={i}><td>{fmtDate(h.date)}</td><td>{h.workout}</td><td>{h.name}</td><td>{h.sets} × {h.reps}</td><td>{+h.weight ? `${imperial ? (h.weight * KG_TO_LB).toFixed(1) + ' lb' : h.weight + ' kg'}` : 'BW'}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NutritionAnalytics() {
  const { data } = useApp();
  const [days, setDays] = useState(14);
  const goals = data.goals;

  const daily = [...Array(days)].map((_, i) => {
    const date = daysAgo(days - 1 - i);
    const t = data.meals.filter((m) => m.date === date).map(mealTotals)
      .reduce((a, x) => ({ calories: a.calories + x.calories, protein: a.protein + x.protein, carbs: a.carbs + x.carbs, fat: a.fat + x.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
    return { date: shortDate(date), ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Math.round(v)])) };
  });
  const logged = daily.filter((d) => d.calories > 0);
  const avg = (k) => (logged.length ? Math.round(logged.reduce((s, d) => s + d[k], 0) / logged.length) : 0);

  const macroKcal = [
    { name: 'Protein', value: avg('protein') * 4, color: MACRO_COLORS.protein },
    { name: 'Carbs', value: avg('carbs') * 4, color: MACRO_COLORS.carbs },
    { name: 'Fat', value: avg('fat') * 9, color: MACRO_COLORS.fat },
  ];
  const totalMacroKcal = macroKcal.reduce((s, m) => s + m.value, 0) || 1;

  const byMeal = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'].map((t) => ({
    meal: t,
    calories: Math.round(data.meals.filter((m) => m.mealType === t).reduce((s, m) => s + mealTotals(m).calories, 0) / Math.max(1, logged.length)),
  }));

  const insights = [];
  if (avg('calories') > goals.calories * 1.05) insights.push(`You're averaging ${avg('calories') - goals.calories} kcal above your daily goal.`);
  else if (avg('calories') < goals.calories * 0.9) insights.push(`You're averaging ${goals.calories - avg('calories')} kcal below your daily goal.`);
  else insights.push('Your calorie intake is right on target. Nice consistency!');
  if (avg('protein') < goals.protein) insights.push(`Protein is ${goals.protein - avg('protein')} g/day short of your ${goals.protein} g goal. Try adding a shake or Greek yogurt.`);
  else insights.push('You are hitting your protein goal on average.');
  insights.push(`You logged food on ${logged.length} of the last ${days} days.`);

  return (
    <div className="grid" style={{ gap: 20 }}>
      <div className="chips">{[7, 14, 30].map((d) => <button key={d} className={`chip ${days === d ? 'active' : ''}`} onClick={() => setDays(d)}>Last {d} days</button>)}</div>
      <div className="grid grid-4">
        {[['Avg calories', `${avg('calories')} kcal`], ['Avg protein', `${avg('protein')} g`], ['Avg carbs', `${avg('carbs')} g`], ['Avg fat', `${avg('fat')} g`]].map(([l, v]) => (
          <div key={l} className="card"><small className="muted">{l}</small><div className="price" style={{ fontSize: '1.8rem' }}>{v}</div></div>
        ))}
      </div>

      <ChartCard title="Daily calorie intake" sub={`Goal: ${goals.calories} kcal`} height={300}>
        <ResponsiveContainer>
          <BarChart data={daily} margin={{ left: -10 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" {...axisProps} /><YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            <ReferenceLine y={goals.calories} stroke="#38bdf8" strokeDasharray="5 5" />
            <Bar dataKey="calories" radius={[6, 6, 0, 0]}>
              {daily.map((d, i) => <Cell key={i} fill={d.calories > goals.calories ? '#f59e0b' : '#b6f23f'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <ChartCard title="Macronutrient distribution" sub="Share of calories, average day">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={macroKcal} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="85%" paddingAngle={3} stroke="none"
                label={({ name, value }) => `${name} ${Math.round((value / totalMacroKcal) * 100)}%`}>
                {macroKcal.map((m) => <Cell key={m.name} fill={m.color} />)}
              </Pie>
              <Tooltip {...tooltipProps} formatter={(v) => `${v} kcal`} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Calories by meal" sub="Average per logged day">
          <ResponsiveContainer>
            <BarChart data={byMeal} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid stroke="var(--border)" horizontal={false} />
              <XAxis type="number" {...axisProps} /><YAxis type="category" dataKey="meal" {...axisProps} width={80} />
              <Tooltip {...tooltipProps} />
              <Bar dataKey="calories" fill="#38bdf8" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Macro trends" sub="Grams per day">
        <ResponsiveContainer>
          <LineChart data={daily} margin={{ left: -10, right: 10 }}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" {...axisProps} /><YAxis {...axisProps} />
            <Tooltip {...tooltipProps} /><Legend />
            <Line dataKey="protein" name="Protein" stroke={MACRO_COLORS.protein} strokeWidth={2} dot={false} />
            <Line dataKey="carbs" name="Carbs" stroke={MACRO_COLORS.carbs} strokeWidth={2} dot={false} />
            <Line dataKey="fat" name="Fat" stroke={MACRO_COLORS.fat} strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="card">
        <h3>Insights</h3>
        <ul className="check-list" style={{ margin: '12px 0 0' }}>{insights.map((t) => <li key={t}>💡 {t}</li>)}</ul>
      </div>
    </div>
  );
}
