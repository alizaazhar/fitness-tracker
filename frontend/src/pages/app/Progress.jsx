import { useMemo, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { FiPlus, FiTrash2, FiEdit2, FiTarget } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import Modal from '../../components/Modal';
import { ChartCard, axisProps, tooltipProps } from '../../components/charts';
import { todayISO, fmtDate, shortDate, showWeight, showLength, toKg, toCm, fromKg, fromCm, KG_TO_LB, CM_TO_IN } from '../../utils/helpers';

const METRICS = [
  { key: 'weight', label: 'Body weight', kind: 'weight' },
  { key: 'bodyFat', label: 'Body fat %', kind: 'pct' },
  { key: 'waist', label: 'Waist', kind: 'length' },
  { key: 'chest', label: 'Chest', kind: 'length' },
  { key: 'arms', label: 'Arms', kind: 'length' },
  { key: 'benchMax', label: 'Bench press max', kind: 'weight' },
  { key: 'runTime5k', label: '5K run time (min)', kind: 'time' },
];

export default function Progress() {
  const { data, progress, settings, setGoals, toast } = useApp();
  const units = settings.units;
  const [metric, setMetric] = useState('weight');
  const [range, setRange] = useState('all');
  const [modal, setModal] = useState(null);
  const [goalOpen, setGoalOpen] = useState(false);

  const sorted = useMemo(() => [...data.progress].sort((a, b) => a.date.localeCompare(b.date)), [data.progress]);
  const filtered = useMemo(() => {
    if (range === 'all') return sorted;
    const d = new Date(); d.setDate(d.getDate() - +range);
    const cut = d.toISOString().slice(0, 10);
    return sorted.filter((p) => p.date >= cut);
  }, [sorted, range]);

  const m = METRICS.find((x) => x.key === metric);
  const conv = (v, kind) => {
    if (v === '' || v == null) return null;
    if (kind === 'weight' && units === 'imperial') return +(v * KG_TO_LB).toFixed(1);
    if (kind === 'length' && units === 'imperial') return +(v * CM_TO_IN).toFixed(1);
    return +(+v).toFixed(1);
  };
  const unitLabel = (kind) => (kind === 'weight' ? (units === 'imperial' ? 'lb' : 'kg') : kind === 'length' ? (units === 'imperial' ? 'in' : 'cm') : kind === 'pct' ? '%' : 'min');
  const series = filtered.map((p) => ({ date: shortDate(p.date), value: conv(p[metric], m.kind), goal: metric === 'weight' ? conv(data.goals.targetWeight, 'weight') : undefined }));
  const bodySeries = filtered.map((p) => ({ date: shortDate(p.date), Waist: conv(p.waist, 'length'), Chest: conv(p.chest, 'length'), Arms: conv(p.arms, 'length') }));

  const first = filtered.find((p) => p[metric] !== '' && p[metric] != null);
  const last = [...filtered].reverse().find((p) => p[metric] !== '' && p[metric] != null);
  const delta = first && last ? conv(last[metric], m.kind) - conv(first[metric], m.kind) : 0;

  const save = async (entry) => {
    const clean = {
      ...entry,
      weight: toKg(entry.weight, units), benchMax: toKg(entry.benchMax, units),
      waist: toCm(entry.waist, units), chest: toCm(entry.chest, units), arms: toCm(entry.arms, units),
      bodyFat: entry.bodyFat === '' ? '' : +entry.bodyFat, runTime5k: entry.runTime5k === '' ? '' : +entry.runTime5k,
    };
    try {
      if (entry.id) { const { id, ...body } = clean; await progress.update(entry.id, body); toast('Entry updated'); }
      else { await progress.add(clean); toast('Progress recorded'); }
      setModal(null);
    } catch (e) { toast(e.message); }
  };

  const openEdit = (p) => setModal({ ...p, weight: fromKg(p.weight, units), benchMax: fromKg(p.benchMax, units), waist: fromCm(p.waist, units), chest: fromCm(p.chest, units), arms: fromCm(p.arms, units) });

  return (
    <>
      <div className="page-head row between">
        <div><h1>Progress</h1><p className="muted">Record weight, body measurements and performance metrics.</p></div>
        <div className="row">
          <button className="btn btn-ghost btn-sm" onClick={() => setGoalOpen(true)}><FiTarget /> Goals</button>
          <button className="btn btn-primary" onClick={() => setModal({ date: todayISO(), weight: '', bodyFat: '', waist: '', chest: '', arms: '', benchMax: '', runTime5k: '' })}><FiPlus /> New entry</button>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20, display: 'grid', gap: 12 }}>
        <div className="chips">{METRICS.map((x) => <button key={x.key} className={`chip ${metric === x.key ? 'active' : ''}`} onClick={() => setMetric(x.key)}>{x.label}</button>)}</div>
        <div className="chips">{[['30', '30 days'], ['90', '90 days'], ['365', '1 year'], ['all', 'All time']].map(([v, l]) => <button key={v} className={`chip ${range === v ? 'active' : ''}`} onClick={() => setRange(v)}>{l}</button>)}</div>
      </div>

      <div style={{ marginBottom: 20 }}>
        <ChartCard title={`${m.label} over time`} height={320}
          sub={first && last ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)} ${unitLabel(m.kind)} in selected range` : 'No data yet'}>
          <ResponsiveContainer>
            <LineChart data={series} margin={{ left: -10, right: 10 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axisProps} />
              <YAxis domain={['auto', 'auto']} {...axisProps} unit={` ${unitLabel(m.kind)}`} width={70} />
              <Tooltip {...tooltipProps} />
              <Line type="monotone" dataKey="value" name={m.label} stroke="#b6f23f" strokeWidth={3} dot={{ r: 4, fill: '#b6f23f' }} activeDot={{ r: 7 }} connectNulls />
              {metric === 'weight' && <Line type="monotone" dataKey="goal" name="Target" stroke="#38bdf8" strokeDasharray="6 6" dot={false} />}
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={{ marginBottom: 20 }}>
        <ChartCard title="Body measurements" sub={`In ${unitLabel('length')}`}>
          <ResponsiveContainer>
            <LineChart data={bodySeries} margin={{ left: -10, right: 10 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" {...axisProps} />
              <YAxis domain={['auto', 'auto']} {...axisProps} />
              <Tooltip {...tooltipProps} />
              <Legend />
              <Line dataKey="Chest" stroke="#38bdf8" strokeWidth={2} connectNulls />
              <Line dataKey="Waist" stroke="#b6f23f" strokeWidth={2} connectNulls />
              <Line dataKey="Arms" stroke="#f59e0b" strokeWidth={2} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 10 }}>History</h3>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Date</th><th>Weight</th><th>Body fat</th><th>Waist</th><th>Chest</th><th>Arms</th><th>Bench max</th><th>5K time</th><th></th></tr></thead>
            <tbody>
              {[...sorted].reverse().map((p) => (
                <tr key={p.id}>
                  <td>{fmtDate(p.date)}</td><td>{showWeight(p.weight, units)}</td><td>{p.bodyFat !== '' ? `${p.bodyFat}%` : '-'}</td>
                  <td>{showLength(p.waist, units)}</td><td>{showLength(p.chest, units)}</td><td>{showLength(p.arms, units)}</td>
                  <td>{showWeight(p.benchMax, units)}</td><td>{p.runTime5k !== '' ? `${(+p.runTime5k).toFixed(1)} min` : '-'}</td>
                  <td><div className="row" style={{ flexWrap: 'nowrap' }}>
                    <button className="icon-btn" onClick={() => openEdit(p)} aria-label="Edit"><FiEdit2 /></button>
                    <button className="icon-btn" onClick={async () => { try { await progress.remove(p.id); toast('Entry deleted'); } catch (e) { toast(e.message); } }} aria-label="Delete"><FiTrash2 /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.id ? 'Edit entry' : 'New progress entry'}>
        {modal && <EntryForm initial={modal} units={units} onSave={save} />}
      </Modal>
      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Fitness goals">
        <GoalsForm goals={data.goals} units={units} onSave={async (g) => { try { await setGoals(g); setGoalOpen(false); toast('Goals saved'); } catch (e) { toast(e.message); } }} />
      </Modal>
    </>
  );
}

function EntryForm({ initial, units, onSave }) {
  const [e, setE] = useState(initial);
  const w = units === 'imperial' ? 'lb' : 'kg';
  const l = units === 'imperial' ? 'in' : 'cm';
  const fields = [['weight', `Weight (${w})`], ['bodyFat', 'Body fat (%)'], ['waist', `Waist (${l})`], ['chest', `Chest (${l})`], ['arms', `Arms (${l})`], ['benchMax', `Bench max (${w})`], ['runTime5k', '5K time (min)']];
  return (
    <form className="form" onSubmit={(ev) => { ev.preventDefault(); onSave(e); }}>
      <div className="field"><label htmlFor="p-date">Date</label><input id="p-date" type="date" className="input" value={e.date} onChange={(x) => setE({ ...e, date: x.target.value })} /></div>
      <div className="form-row">
        {fields.map(([k, lab]) => (
          <div key={k} className="field"><label htmlFor={`p-${k}`}>{lab}</label><input id={`p-${k}`} className="input" type="number" step="0.1" min="0" value={e[k]} onChange={(x) => setE({ ...e, [k]: x.target.value === '' ? '' : +x.target.value })} /></div>
        ))}
      </div>
      <button className="btn btn-primary" type="submit">Save entry</button>
    </form>
  );
}

function GoalsForm({ goals, units, onSave }) {
  const [g, setG] = useState({ workoutsPerWeek: goals.workoutsPerWeek, targetWeight: fromKg(goals.targetWeight, units) });
  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); onSave({ workoutsPerWeek: +g.workoutsPerWeek, targetWeight: toKg(+g.targetWeight, units) }); }}>
      <div className="form-row">
        <div className="field"><label htmlFor="gw">Workouts per week</label><input id="gw" className="input" type="number" min="1" max="14" value={g.workoutsPerWeek} onChange={(e) => setG({ ...g, workoutsPerWeek: e.target.value })} /></div>
        <div className="field"><label htmlFor="gt">Target weight ({units === 'imperial' ? 'lb' : 'kg'})</label><input id="gt" className="input" type="number" step="0.1" value={g.targetWeight} onChange={(e) => setG({ ...g, targetWeight: e.target.value })} /></div>
      </div>
      <button className="btn btn-primary" type="submit">Save goals</button>
    </form>
  );
}
