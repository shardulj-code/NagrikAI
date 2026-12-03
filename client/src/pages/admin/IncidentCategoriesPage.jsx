import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { listReports } from '../../services/api.js';
import { CATEGORIES } from '../../utils/puneData.js';
import { CategoryIconChip, SeverityBadge } from '../../components/ui/Badges.jsx';

export function IncidentCategoriesPage() {
  const [counts, setCounts] = useState({});
  const [customCategories, setCustomCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTeam, setNewTeam] = useState('Roads & Works');

  useEffect(() => {
    listReports({ limit: 100 })
      .then((res) => {
        const map = {};
        (res.reports || []).forEach((r) => {
          map[r.category] = (map[r.category] || 0) + 1;
        });
        setCounts(map);
      })
      .catch(() => {});
  }, []);

  const allCategories = [
    ...CATEGORIES.map((c) => ({
      ...c,
      count: counts[c.value] || 0,
      status: 'Active',
    })),
    ...customCategories,
  ];

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCustomCategories((prev) => [
      ...prev,
      {
        value: `CUSTOM_${prev.length + 1}`,
        label: newName.trim(),
        team: newTeam,
        defaultSeverity: 'MEDIUM',
        count: 0,
        status: 'Active',
      },
    ]);
    setNewName('');
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          The city&apos;s issue index
        </h1>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add category</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-secondary/50 text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 text-right font-medium">Reports</th>
              <th className="px-4 py-3 font-medium">Default team</th>
              <th className="px-4 py-3 font-medium">Severity guide</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {allCategories.map((c) => (
              <tr key={c.value} className="hover:bg-secondary/30">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <CategoryIconChip category={c.value} />
                    <div>
                      <div className="font-semibold text-foreground">{c.label}</div>
                      {c.mr && (
                        <div className="text-[11px] text-muted-foreground">
                          {c.mr} · {c.hi}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-right font-mono text-foreground">{c.count}</td>
                <td className="px-4 py-3 text-foreground">{c.team}</td>
                <td className="px-4 py-3">
                  <SeverityBadge severity={c.defaultSeverity} />
                </td>
                <td className="px-4 py-3 font-semibold text-chart-1">{c.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Categories are localized across English, मराठी, and हिन्दी.
      </p>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-sm rounded-lg border border-border bg-card p-5 space-y-4 shadow-lg"
          >
            <h2 className="text-base font-bold text-foreground">Add incident category</h2>
            <div>
              <label className="block text-xs font-medium text-foreground">Category label</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Stormwater drain"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-foreground">Default team</label>
              <input
                type="text"
                value={newTeam}
                onChange={(e) => setNewTeam(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-md border border-border px-3 py-1.5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                Add
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
