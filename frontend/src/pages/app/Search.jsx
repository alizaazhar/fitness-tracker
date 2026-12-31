import { useMemo, useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { FiSearch, FiActivity, FiCoffee, FiUser, FiUserPlus, FiUserCheck } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { CATEGORIES, MEAL_TYPES } from '../../data/seed';
import { api } from '../../utils/api';
import { fmtDate, mealTotals } from '../../utils/helpers';

const TYPES = [
  { key: 'all', label: 'All' },
  { key: 'workouts', label: 'Workouts', icon: FiActivity },
  { key: 'meals', label: 'Nutrition', icon: FiCoffee },
  { key: 'users', label: 'People', icon: FiUser },
];

export default function Search() {
  const { data, toggleFollow, toast } = useApp();
  const [people, setPeople] = useState([]);
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState('');
  const [mealType, setMealType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => setQ(params.get('q') || ''), [params]);

  const term = q.trim().toLowerCase();
  const inRange = (d) => (!from || d >= from) && (!to || d <= to);
  const sorter = (a, b) => (sort === 'newest' ? b.date.localeCompare(a.date) : sort === 'oldest' ? a.date.localeCompare(b.date) : (a.name || '').localeCompare(b.name || ''));

  const workouts = useMemo(() => data.workouts
    .filter((w) => (!category || w.category === category) && inRange(w.date) &&
      (!term || [w.name, w.category, w.notes, ...w.tags, ...w.exercises.map((e) => e.name)].join(' ').toLowerCase().includes(term)))
    .sort(sorter), [data.workouts, term, category, from, to, sort]); // eslint-disable-line

  const meals = useMemo(() => data.meals
    .filter((m) => (!mealType || m.mealType === mealType) && inRange(m.date) &&
      (!term || [m.mealType, ...m.items.map((i) => i.food)].join(' ').toLowerCase().includes(term)))
    .map((m) => ({ ...m, name: m.items.map((i) => i.food).join(', ') }))
    .sort(sorter), [data.meals, term, mealType, from, to, sort]); // eslint-disable-line

  // People come from the real users in MongoDB (public profiles only)
  useEffect(() => {
    let alive = true;
    const t = setTimeout(() => { api.searchPeople(term).then((l) => alive && setPeople(l)).catch(() => alive && setPeople([])); }, 250);
    return () => { alive = false; clearTimeout(t); };
  }, [term]);
  const users = useMemo(() => [...people].sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : b.followers - a.followers)), [people, sort]);

  const show = (k) => type === 'all' || type === k;
  const total = (show('workouts') ? workouts.length : 0) + (show('meals') ? meals.length : 0) + (show('users') ? users.length : 0);

  const reset = () => { setCategory(''); setMealType(''); setFrom(''); setTo(''); setSort('newest'); };

  return (
    <>
      <div className="page-head"><h1>Search</h1><p className="muted">Find workouts, nutrition entries and other users.</p></div>

      <form className="card" style={{ marginBottom: 20, display: 'grid', gap: 14 }} onSubmit={(e) => { e.preventDefault(); setParams(q ? { q } : {}); }} role="search">
        <div style={{ position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', left: 14, top: '50%', translate: '0 -50%', color: 'var(--muted)' }} />
          <input className="input" style={{ paddingLeft: 40 }} placeholder="Search anything…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search query" autoFocus />
        </div>
        <div className="chips">{TYPES.map((t) => <button type="button" key={t.key} className={`chip ${type === t.key ? 'active' : ''}`} onClick={() => setType(t.key)}>{t.label}</button>)}</div>
        <div className="form-row">
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category"><option value="">Any category</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="input" value={mealType} onChange={(e) => setMealType(e.target.value)} aria-label="Meal type"><option value="">Any meal</option>{MEAL_TYPES.map((c) => <option key={c}>{c}</option>)}</select>
          <input className="input" type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
          <input className="input" type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort"><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="name">Name A–Z</option></select>
        </div>
        <div className="row between"><small className="muted">{total} result{total !== 1 && 's'}</small><button type="button" className="btn btn-ghost btn-sm" onClick={reset}>Clear filters</button></div>
      </form>

      {show('users') && users.length > 0 && (
        <Section title="People" count={users.length}>
          <div className="grid grid-3">
            {users.map((u) => {
              const following = u.following;
              return (
                <div key={u.id} className="card">
                  <div className="row"><div className="avatar">{u.avatar ? <img src={u.avatar} alt="" /> : u.name[0]}</div><div><strong>{u.name}</strong><div className="muted" style={{ fontSize: '.82rem' }}>@{u.username}</div></div></div>
                  <p className="muted" style={{ margin: '10px 0', fontSize: '.9rem' }}>{u.bio || 'No bio yet.'}</p>
                  <div className="row between"><span className="badge accent">{u.location || 'Member'}</span><small className="muted">{u.followers.toLocaleString()} followers</small></div>
                  <button className={`btn btn-sm ${following ? 'btn-ghost' : 'btn-primary'}`} style={{ marginTop: 12, width: '100%' }}
                    onClick={async () => { try { const now = await toggleFollow(u.id); setPeople((l) => l.map((x) => (x.id === u.id ? { ...x, following: now, followers: x.followers + (now ? 1 : -1) } : x))); toast(now ? `Following ${u.name}` : `Unfollowed ${u.name}`); } catch (e) { toast(e.message); } }}>
                    {following ? <><FiUserCheck /> Following</> : <><FiUserPlus /> Follow</>}
                  </button>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {show('workouts') && workouts.length > 0 && (
        <Section title="Workouts" count={workouts.length}>
          <div className="card">{workouts.slice(0, 30).map((w) => (
            <Link to="/app/workouts" key={w.id} className="list-item">
              <FiActivity color="var(--accent)" />
              <div style={{ flex: 1 }}><strong>{w.name}</strong><div className="muted" style={{ fontSize: '.82rem' }}>{fmtDate(w.date)} · {w.exercises.map((e) => e.name).join(', ')}</div></div>
              <span className="badge accent">{w.category}</span>
            </Link>
          ))}</div>
        </Section>
      )}

      {show('meals') && meals.length > 0 && (
        <Section title="Nutrition entries" count={meals.length}>
          <div className="card">{meals.slice(0, 30).map((m) => (
            <Link to="/app/nutrition" key={m.id} className="list-item">
              <FiCoffee color="var(--accent-2)" />
              <div style={{ flex: 1 }}><strong>{m.name}</strong><div className="muted" style={{ fontSize: '.82rem' }}>{fmtDate(m.date)} · {m.mealType}</div></div>
              <span className="badge blue">{Math.round(mealTotals(m).calories)} kcal</span>
            </Link>
          ))}</div>
        </Section>
      )}

      {total === 0 && <div className="card empty">No results. Try another keyword or clear the filters.</div>}
    </>
  );
}

function Section({ title, count, children }) {
  return (
    <section style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>{title} <span className="muted" style={{ fontWeight: 400 }}>({count})</span></h2>
      {children}
    </section>
  );
}
