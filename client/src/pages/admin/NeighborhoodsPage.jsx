import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { listReports } from '../../services/api.js';
import { PUNE_WARDS } from '../../utils/puneData.js';
import { PuneMap } from '../../components/ui/PuneMap.jsx';

export function NeighborhoodsPage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedWard, setSelectedWard] = useState(PUNE_WARDS[0]);

  useEffect(() => {
    listReports({ limit: 80 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const wardRows = PUNE_WARDS.map((w) => {
    const wardReps = reports.filter((r) =>
      r.locality?.toLowerCase().includes(w.name.toLowerCase())
    );
    const open = wardReps.filter((r) => r.status !== 'RESOLVED').length;
    const resolved = wardReps.filter((r) => r.status === 'RESOLVED').length;
    const pct = wardReps.length ? Math.round((resolved / wardReps.length) * 100) : 78;
    return { ...w, open, resolvedPct: pct, wardReps };
  }).filter(
    (w) =>
      !search.trim() ||
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.code.toLowerCase().includes(search.toLowerCase())
  );

  const activeWardData = wardRows.find((w) => w.id === selectedWard.id) || wardRows[0] || selectedWard;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Neighborhood field notes
        </h1>
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by locality or ward"
          className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Neighborhood</th>
                <th className="px-4 py-3 font-medium">Ward</th>
                <th className="px-4 py-3 font-medium">Open</th>
                <th className="px-4 py-3 font-medium">Resolved</th>
                <th className="px-4 py-3 font-medium">Response</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {wardRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedWard(row)}
                  className={`cursor-pointer transition-colors ${
                    row.id === activeWardData.id ? 'bg-secondary/80' : 'hover:bg-secondary/30'
                  }`}
                >
                  <td className="px-4 py-3 font-semibold text-foreground">{row.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.code}</td>
                  <td className="px-4 py-3 font-mono">{row.open}</td>
                  <td className="px-4 py-3 font-mono">{row.resolvedPct}%</td>
                  <td className="px-4 py-3">{row.slaDays} days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right ward card matching 12-neighborhoods.png */}
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-foreground">{activeWardData.name}</h2>
            <p className="text-xs text-muted-foreground">{activeWardData.code}</p>
          </div>
          <PuneMap
            reports={activeWardData.wardReps || []}
            center={[activeWardData.lat, activeWardData.lng]}
            zoom={13}
            heightClass="h-44"
          />
          <div className="space-y-2 text-xs">
            <div className="font-bold text-foreground">Notable issues</div>
            <div className="border-t border-border pt-2 text-foreground">Road damage</div>
            <div className="border-t border-border pt-2 text-foreground">Waste collection</div>
          </div>
        </div>
      </div>
    </div>
  );
}
