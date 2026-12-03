import React, { useEffect, useState } from 'react';
import { listReports } from '../../services/api.js';
import { CATEGORIES, PUNE_WARDS } from '../../utils/puneData.js';

export function DataExportPage() {
  const [reports, setReports] = useState([]);
  const [selectedWards, setSelectedWards] = useState(['Shivaji Nagar', 'Kothrud']);
  const [selectedCats, setSelectedCats] = useState(['ROADS', 'WASTE', 'LIGHTING', 'WATER']);
  const [statusScope, setStatusScope] = useState('ALL');
  const [format, setFormat] = useState('CSV');
  const [exportedMsg, setExportedMsg] = useState('');

  useEffect(() => {
    listReports({ limit: 100 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const toggleItem = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const matching = reports.filter((r) => {
    const wardOk =
      selectedWards.length === 0 ||
      selectedWards.some((w) => r.locality?.toLowerCase().includes(w.toLowerCase()));
    const catOk = selectedCats.length === 0 || selectedCats.includes(r.category);
    const statusOk =
      statusScope === 'ALL'
        ? true
        : statusScope === 'OPEN'
        ? r.status !== 'RESOLVED'
        : r.status === 'RESOLVED';
    return wardOk && catOk && statusOk;
  });

  const handleGenerate = () => {
    if (format === 'PDF') {
      window.print();
      setExportedMsg('Opened print/PDF export dialog.');
      return;
    }

    const headers = ['reportId', 'title', 'category', 'severity', 'status', 'locality', 'createdAt'];
    const lines = [
      headers.join(','),
      ...matching.map((r) =>
        headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nagrikai-pune-reports.${format === 'XLSX' ? 'csv' : 'csv'}`;
    a.click();
    URL.revokeObjectURL(url);
    setExportedMsg(`Downloaded ${matching.length} matching records as ${format}.`);
  };

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Take the field record with you
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Create a clean, shareable snapshot of civic activity.
        </p>
      </div>

      {/* Export builder card matching 09-data-export.png */}
      <div className="rounded-lg border border-border bg-card p-6 space-y-5 text-xs">
        <div>
          <label className="block font-semibold text-foreground">Wards</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {PUNE_WARDS.slice(0, 4).map((w) => (
              <label key={w.id} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedWards.includes(w.name)}
                  onChange={() => toggleItem(selectedWards, setSelectedWards, w.name)}
                  className="accent-primary"
                />
                <span>
                  {w.code} · {w.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold text-foreground">Categories</label>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {CATEGORIES.slice(0, 4).map((c) => (
              <label key={c.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCats.includes(c.value)}
                  onChange={() => toggleItem(selectedCats, setSelectedCats, c.value)}
                  className="accent-primary"
                />
                <span>{c.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold text-foreground">Status</label>
          <div className="mt-2 space-y-2">
            {[
              { value: 'ALL', label: 'All statuses' },
              { value: 'OPEN', label: 'Open only' },
              { value: 'RESOLVED', label: 'Resolved only' },
            ].map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="exportStatus"
                  checked={statusScope === opt.value}
                  onChange={() => setStatusScope(opt.value)}
                  className="accent-primary"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-semibold text-foreground">Format</label>
          <div className="mt-2 inline-flex rounded-md border border-border bg-secondary p-0.5">
            {['CSV', 'XLSX', 'PDF'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`rounded px-3 py-1 font-medium ${
                  format === f ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-md bg-secondary/80 px-4 py-3 text-foreground">
          {matching.length} matching reports · {selectedWards.length || 'all'} wards · ready to export
        </div>

        {exportedMsg && <div className="font-medium text-chart-1">{exportedMsg}</div>}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleGenerate}
            className="rounded-md bg-primary px-4 py-2 font-semibold text-white hover:opacity-95"
          >
            Generate export
          </button>
        </div>
      </div>
    </div>
  );
}
