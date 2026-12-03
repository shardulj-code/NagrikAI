import React from 'react';

export function FieldJournalChart({ data = [] }) {
  const width = 520;
  const height = 210;
  const pad = { top: 18, right: 20, bottom: 30, left: 32 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;

  const rawMax = Math.max(4, ...data.flatMap((d) => [d.opened || 0, d.resolved || 0]));
  const step = Math.ceil(rawMax / 4);
  const maxVal = step * 4;
  const yTicks = [0, step, step * 2, step * 3, maxVal];

  const xPos = (i) =>
    data.length <= 1 ? pad.left + innerW / 2 : pad.left + (i / (data.length - 1)) * innerW;
  const yPos = (val) => pad.top + innerH - (val / maxVal) * innerH;

  const openedPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(d.opened || 0).toFixed(1)}`)
    .join(' ');
  const resolvedPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(d.resolved || 0).toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible">
        {yTicks.map((tick) => {
          const y = yPos(tick);
          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="var(--border)" strokeWidth="1" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">
                {tick}
              </text>
            </g>
          );
        })}

        {data.length > 0 && (
          <>
            <path d={openedPath} fill="none" stroke="var(--chart-3)" strokeWidth="2.2" strokeLinecap="round" />
            <path d={resolvedPath} fill="none" stroke="var(--chart-1)" strokeWidth="2.2" strokeLinecap="round" />
          </>
        )}

        {data.map((d, i) => (
          <g key={d.label || i}>
            <circle cx={xPos(i)} cy={yPos(d.opened || 0)} r="3" fill="var(--chart-3)" />
            <circle cx={xPos(i)} cy={yPos(d.resolved || 0)} r="3" fill="var(--chart-1)" />
            <text
              x={xPos(i)}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[11px]"
            >
              {d.label}
            </text>
          </g>
        ))}
      </svg>
      <div className="mt-1 flex items-center justify-center gap-5 text-xs">
        <span className="inline-flex items-center gap-1.5 text-destructive">
          <span className="h-2 w-2 rounded-full bg-chart-3" /> Opened
        </span>
        <span className="inline-flex items-center gap-1.5 text-chart-1">
          <span className="h-2 w-2 rounded-full bg-chart-1" /> Resolved
        </span>
      </div>
    </div>
  );
}

export function HorizontalCategoryChart({ items = [] }) {
  const max = Math.max(10, ...items.map((x) => x.count || 0));
  return (
    <div className="space-y-3.5 py-2">
      {items.map((item) => (
        <div key={item.label} className="grid grid-cols-[78px_1fr_36px] items-center gap-3 text-xs">
          <span className="truncate text-right text-muted-foreground">{item.label}</span>
          <div className="h-7 overflow-hidden rounded-sm bg-secondary/70">
            <div
              className="h-full rounded-sm bg-chart-1 transition-all"
              style={{ width: `${Math.max(4, Math.round((item.count / max) * 100))}%` }}
            />
          </div>
          <span className="font-mono text-foreground">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export function SimpleBarChart({ items = [], color = 'var(--chart-1)', heightClass = 'h-44' }) {
  const max = Math.max(1, ...items.map((x) => x.value || 0));
  return (
    <div className={`flex items-end justify-between gap-2 pt-4 ${heightClass}`}>
      {items.map((item) => {
        const val = item.value || 0;
        const pct = val > 0 ? Math.max(8, Math.round((val / max) * 100)) : 0;
        return (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-1.5 h-full justify-end">
            <div className="w-full max-w-[44px] flex-1 flex items-end">
              {val > 0 ? (
                <div
                  className="w-full rounded-t-sm transition-all"
                  style={{ height: `${pct}%`, backgroundColor: color }}
                  title={`${item.label}: ${val}`}
                />
              ) : (
                <div className="h-[2px] w-full rounded-full bg-border" title={`${item.label}: 0`} />
              )}
            </div>
            <span className="text-[11px] text-muted-foreground">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

export function StackedSlaChart({ rows = [] }) {
  const maxTotal = Math.max(10, ...rows.map((r) => (r.within || 0) + (r.outside || 0)));
  return (
    <div className="space-y-3 py-1">
      {rows.map((row) => {
        const wPct = Math.round(((row.within || 0) / maxTotal) * 100);
        const oPct = Math.round(((row.outside || 0) / maxTotal) * 100);
        return (
          <div key={row.team} className="grid grid-cols-[115px_1fr] items-center gap-3 text-xs">
            <span className="truncate text-right text-muted-foreground">{row.team}</span>
            <div className="flex h-6 w-full overflow-hidden rounded-sm bg-transparent">
              <div className="h-full bg-chart-1" style={{ width: `${wPct}%` }} title={`Within SLA: ${row.within}`} />
              <div className="h-full bg-chart-2" style={{ width: `${oPct}%` }} title={`Outside SLA: ${row.outside}`} />
            </div>
          </div>
        );
      })}
      <div className="flex items-center justify-center gap-5 pt-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-chart-2">
          <span className="h-2.5 w-2.5 rounded-xs bg-chart-2" /> Outside SLA
        </span>
        <span className="inline-flex items-center gap-1.5 text-chart-1">
          <span className="h-2.5 w-2.5 rounded-xs bg-chart-1" /> Within SLA
        </span>
      </div>
    </div>
  );
}
