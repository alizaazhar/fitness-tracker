import { useMemo, useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FiDownload, FiFileText, FiFile } from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { daysAgo, todayISO, fmtDate, mealTotals, showWeight, showLength, workoutVolume } from '../../utils/helpers';

const REPORTS = [
  { key: 'progress', label: 'Fitness progress', desc: 'Weight, body measurements and performance metrics.' },
  { key: 'workouts', label: 'Workout log', desc: 'Every workout with exercises, duration and volume.' },
  { key: 'nutrition', label: 'Nutrition summary', desc: 'Daily calories and macros by meal.' },
];

export default function Reports() {
  const { data, user, settings, toast } = useApp();
  const units = settings.units;
  const [type, setType] = useState('progress');
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(todayISO());

  const table = useMemo(() => {
    const inRange = (d) => d >= from && d <= to;
    if (type === 'progress') {
      return {
        head: ['Date', 'Weight', 'Body fat %', 'Waist', 'Chest', 'Arms', 'Bench max', '5K (min)'],
        rows: data.progress.filter((p) => inRange(p.date)).sort((a, b) => a.date.localeCompare(b.date)).map((p) => [
          p.date, showWeight(p.weight, units), p.bodyFat, showLength(p.waist, units), showLength(p.chest, units), showLength(p.arms, units), showWeight(p.benchMax, units), p.runTime5k === '' ? '' : (+p.runTime5k).toFixed(1),
        ]),
      };
    }
    if (type === 'workouts') {
      return {
        head: ['Date', 'Workout', 'Category', 'Tags', 'Exercises', 'Duration (min)', 'Volume (kg)', 'Status'],
        rows: data.workouts.filter((w) => inRange(w.date)).sort((a, b) => a.date.localeCompare(b.date)).map((w) => [
          w.date, w.name, w.category, w.tags.join(' '), w.exercises.map((e) => `${e.name} ${e.sets}x${e.reps}${+e.weight ? ` @${e.weight}kg` : ''}`).join('; '), w.duration, Math.round(workoutVolume(w)), w.completed ? 'Completed' : 'Planned',
        ]),
      };
    }
    const days = [...new Set(data.meals.filter((m) => inRange(m.date)).map((m) => m.date))].sort();
    return {
      head: ['Date', 'Meals', 'Calories', 'Protein (g)', 'Carbs (g)', 'Fat (g)'],
      rows: days.map((d) => {
        const ms = data.meals.filter((m) => m.date === d);
        const t = ms.map(mealTotals).reduce((a, x) => ({ c: a.c + x.calories, p: a.p + x.protein, cb: a.cb + x.carbs, f: a.f + x.fat }), { c: 0, p: 0, cb: 0, f: 0 });
        return [d, ms.length, Math.round(t.c), Math.round(t.p), Math.round(t.cb), Math.round(t.f)];
      }),
    };
  }, [type, from, to, data, units]);

  const meta = REPORTS.find((r) => r.key === type);
  const fileBase = `fitness-tracker-${type}-${from}-to-${to}`;

  const exportCSV = () => {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [table.head, ...table.rows].map((r) => r.map(esc).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `${fileBase}.csv` });
    a.click();
    URL.revokeObjectURL(url);
    toast('CSV downloaded');
  };

  const exportPDF = () => {
    const doc = new jsPDF({ orientation: type === 'workouts' ? 'landscape' : 'portrait' });
    doc.setFillColor(10, 12, 16); doc.rect(0, 0, doc.internal.pageSize.getWidth(), 28, 'F');
    doc.setTextColor(182, 242, 63); doc.setFontSize(18); doc.text('Fitness Tracker', 14, 17);
    doc.setTextColor(255, 255, 255); doc.setFontSize(11); doc.text(`${meta.label} report`, 50, 17);
    doc.setTextColor(60, 60, 60); doc.setFontSize(10);
    doc.text(`Name: ${user.name}  ·  Period: ${fmtDate(from)} – ${fmtDate(to)}  ·  Generated: ${fmtDate(todayISO())}`, 14, 38);
    autoTable(doc, {
      startY: 44, head: [table.head], body: table.rows,
      headStyles: { fillColor: [20, 25, 34], textColor: [182, 242, 63] },
      styles: { fontSize: 8.5, cellPadding: 2.5 }, alternateRowStyles: { fillColor: [244, 246, 249] },
    });
    doc.save(`${fileBase}.pdf`);
    toast('PDF downloaded');
  };

  return (
    <>
      <div className="page-head"><h1>Reports & Export</h1><p className="muted">Generate reports for your progress and nutrition, and download them as PDF or CSV.</p></div>

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        {REPORTS.map((r) => (
          <button key={r.key} className="card" onClick={() => setType(r.key)}
            style={{ textAlign: 'left', color: 'inherit', borderColor: type === r.key ? 'var(--accent)' : undefined }} aria-pressed={type === r.key}>
            <div className="feature-icon"><FiFileText /></div>
            <h3>{r.label}</h3><p className="muted" style={{ fontSize: '.9rem' }}>{r.desc}</p>
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="row between">
          <div className="row">
            <div className="field"><label htmlFor="r-from">From</label><input id="r-from" type="date" className="input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} /></div>
            <div className="field"><label htmlFor="r-to">To</label><input id="r-to" type="date" className="input" value={to} min={from} onChange={(e) => setTo(e.target.value)} /></div>
            <div className="chips" style={{ alignSelf: 'flex-end' }}>
              {[[7, '7d'], [30, '30d'], [90, '90d']].map(([n, l]) => <button key={n} className="chip" onClick={() => { setFrom(daysAgo(n)); setTo(todayISO()); }}>{l}</button>)}
            </div>
          </div>
          <div className="row">
            <button className="btn btn-ghost" onClick={exportCSV} disabled={!table.rows.length}><FiFile /> Export CSV</button>
            <button className="btn btn-primary" onClick={exportPDF} disabled={!table.rows.length}><FiDownload /> Export PDF</button>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="row between" style={{ marginBottom: 10 }}><h3>Preview: {meta.label}</h3><span className="badge">{table.rows.length} rows</span></div>
        {table.rows.length === 0 ? <div className="empty">No data in this date range.</div> : (
          <div className="table-wrap" style={{ maxHeight: 460, overflowY: 'auto' }}>
            <table className="table">
              <thead><tr>{table.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={{ whiteSpace: j === 4 && type === 'workouts' ? 'normal' : 'nowrap' }}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
