import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Layers, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react';
import { listReports } from '../../services/api.js';
import { formatRelativeTime } from '../../utils/puneData.js';
import { PuneMap } from '../../components/ui/PuneMap.jsx';
import { SeverityBadge } from '../../components/ui/Badges.jsx';

export function MobileMapPage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [heatmap, setHeatmap] = useState(false);
  const [selected, setSelected] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(true);

  useEffect(() => {
    listReports({ limit: 50 })
      .then((res) => {
        const rows = res.reports || [];
        setReports(rows);
        if (rows.length > 0) setSelected(rows[0]);
      })
      .catch(() => {});
  }, []);

  const filtered = reports.filter((r) => {
    const matchText =
      !search.trim() ||
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.locality?.toLowerCase().includes(search.toLowerCase()) ||
      r.reportId?.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'OPEN'
        ? r.status !== 'RESOLVED'
        : r.status === 'RESOLVED';
    return matchText && matchStatus;
  });

  return (
    <div className="space-y-3">
      {/* Search + layer toggle matching 18-mobile-city-map.png */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Pune streets"
            className="w-full rounded-lg border border-border bg-card py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
        <button
          type="button"
          onClick={() => setHeatmap((v) => !v)}
          className={`flex h-9 w-9 items-center justify-center rounded-lg border border-border ${
            heatmap ? 'bg-primary text-white' : 'bg-card text-foreground'
          }`}
          title="Toggle heatmap layer"
        >
          <Layers className="h-4 w-4" />
        </button>
      </div>

      {/* Filter pill + legend bar */}
      <div className="flex items-center justify-between gap-2">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white focus:outline-none"
        >
          <option value="ALL">All reports</option>
          <option value="OPEN">Open reports</option>
          <option value="RESOLVED">Resolved</option>
        </select>

        <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-1.5 text-[11px]">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-primary" /> Open
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-chart-1" /> Resolved
          </span>
        </div>
      </div>

      {/* Interactive Pune map */}
      <div className="relative">
        <PuneMap
          reports={filtered}
          heightClass="h-80"
          heatmap={heatmap}
          selectedId={selected?.reportId}
          onSelectReport={(rep) => setSelected(rep)}
        />

        {selected && (
          <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5 shadow-xs">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-muted-foreground">{selected.reportId}</span>
                <SeverityBadge severity={selected.severity} />
              </div>
              <div className="mt-1 truncate text-sm font-bold text-foreground">{selected.title}</div>
              <div className="text-xs text-muted-foreground">
                {selected.locality} · {formatRelativeTime(selected.createdAt)}
              </div>
            </div>
            <Link
              to={`/reports/${encodeURIComponent(selected.reportId)}`}
              className="shrink-0 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              View report
            </Link>
          </div>
        )}
      </div>

      {/* Collapsible Nearby sheet */}
      <div className="rounded-lg border border-border bg-card">
        <button
          type="button"
          onClick={() => setSheetOpen((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
        >
          <span className="text-sm font-bold text-foreground">
            Nearby · {filtered.length} reports
          </span>
          {sheetOpen ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {sheetOpen && (
          <div className="divide-y divide-border border-t border-border">
            {filtered.slice(0, 6).map((rep) => (
              <Link
                key={rep.reportId}
                to={`/reports/${encodeURIComponent(rep.reportId)}`}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-secondary/40"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-foreground">
                    {rep.reportId} {rep.title}
                  </div>
                  <div className="text-[11px] text-muted-foreground">
                    {rep.severity} · {rep.locality} · {formatRelativeTime(rep.createdAt)}
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
