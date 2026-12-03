import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { listReports } from '../../services/api.js';
import { PuneMap } from '../../components/ui/PuneMap.jsx';
import { formatRelativeTime } from '../../utils/puneData.js';

const MAP_CHIPS = [
  { value: 'ROADS', label: 'Road' },
  { value: 'WASTE', label: 'Waste' },
  { value: 'LIGHTING', label: 'Lighting' },
  { value: 'WATER', label: 'Water' },
];

export function CityMapPage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategories, setActiveCategories] = useState(['ROADS', 'WASTE', 'LIGHTING', 'WATER']);
  const [heatmap, setHeatmap] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    listReports({ limit: 80 })
      .then((res) => {
        const rows = res.reports || [];
        setReports(rows);
        if (rows.length > 0) setSelected(rows[0]);
      })
      .catch(() => {});
  }, []);

  const toggleCat = (val) => {
    setActiveCategories((prev) =>
      prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]
    );
  };

  const filtered = reports.filter((r) => {
    const catMatch = activeCategories.length === 0 || activeCategories.includes(r.category) || !MAP_CHIPS.some((c) => c.value === r.category);
    const q = search.trim().toLowerCase();
    const textMatch =
      !q ||
      r.title?.toLowerCase().includes(q) ||
      r.locality?.toLowerCase().includes(q) ||
      r.reportId?.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  const openCount = filtered.filter((r) => r.status !== 'RESOLVED').length;
  const resolvedCount = filtered.filter((r) => r.status === 'RESOLVED').length;
  const highCount = filtered.filter((r) => r.severity === 'HIGH').length;

  return (
    <div className="space-y-4">
      {/* Toolbar matching 04-city-map.png */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold tracking-tight text-foreground">Street-level signals</h1>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search signals or streets"
            className="w-full rounded-md border border-border bg-card py-1.5 pl-9 pr-3 text-xs text-foreground"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {MAP_CHIPS.map((chip) => {
            const active = activeCategories.includes(chip.value);
            return (
              <button
                key={chip.value}
                type="button"
                onClick={() => toggleCat(chip.value)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-primary text-white'
                    : 'border border-border bg-card text-foreground hover:bg-secondary'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer">
          <span>Heatmap</span>
          <input
            type="checkbox"
            checked={heatmap}
            onChange={(e) => setHeatmap(e.target.checked)}
            className="accent-primary"
          />
        </label>
      </div>

      {/* Map + floating Legend + Selected Card */}
      <div className="relative">
        <PuneMap
          reports={filtered}
          heightClass="h-[540px]"
          zoom={13}
          heatmap={heatmap}
          selectedId={selected?.reportId}
          onSelectReport={setSelected}
        />

        {/* Map Legend overlay matching 04-city-map.png */}
        <div className="absolute right-4 top-4 z-[400] w-48 rounded-lg border border-border bg-card/95 p-3.5 shadow-md text-xs">
          <div className="font-bold text-foreground mb-2">Map legend</div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-2" /> Open reports
              </span>
              <span className="font-mono font-semibold">{openCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-chart-1" /> Resolved
              </span>
              <span className="font-mono font-semibold">{resolvedCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-destructive" /> High severity
              </span>
              <span className="font-mono font-semibold">{highCount}</span>
            </div>
          </div>
        </div>

        {selected && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-3.5 text-xs">
            <div>
              <span className="font-mono font-semibold text-foreground">{selected.reportId}</span>{' '}
              <span className="font-semibold text-foreground">{selected.title}</span> ·{' '}
              <span className="text-muted-foreground">
                {selected.locality} · {selected.severity} · {formatRelativeTime(selected.createdAt)}
              </span>
            </div>
            <Link
              to={`/admin/reports/${encodeURIComponent(selected.reportId)}`}
              className="rounded-md bg-primary px-3 py-1.5 font-semibold text-white hover:opacity-95"
            >
              Open detail
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
