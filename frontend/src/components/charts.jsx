/* Shared chart styling so every Recharts chart matches the theme. */
export const C = {
  accent: 'var(--accent)',
  blue: 'var(--accent-2)',
  amber: '#f59e0b',
  rose: '#f472b6',
  grid: 'var(--border)',
  axis: 'var(--muted)',
};
export const MACRO_COLORS = { protein: '#38bdf8', carbs: '#b6f23f', fat: '#f59e0b' };

export const axisProps = { stroke: C.axis, fontSize: 12, tickLine: false, axisLine: false };

export const tooltipProps = {
  contentStyle: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)', fontSize: 13 },
  labelStyle: { color: 'var(--muted)' },
  cursor: { fill: 'color-mix(in srgb, var(--accent) 8%, transparent)' },
};

export function ChartCard({ title, sub, children, height = 260, action }) {
  return (
    <div className="card">
      <div className="row between" style={{ marginBottom: 14 }}>
        <div><h3>{title}</h3>{sub && <small className="muted">{sub}</small>}</div>
        {action}
      </div>
      <div style={{ width: '100%', height }}>{children}</div>
    </div>
  );
}
