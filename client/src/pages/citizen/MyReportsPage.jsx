import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listReports } from '../../services/api.js';
import { useApp } from '../../context/AppContext.jsx';
import { formatRelativeTime } from '../../utils/puneData.js';
import { CategoryIconChip, StatusBadge } from '../../components/ui/Badges.jsx';

export function MyReportsPage() {
  const { myReportIds } = useApp();
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listReports({ limit: 50 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Show user's submitted reports first, plus neighborhood field notes
  const ordered = [...reports].sort((a, b) => {
    const aMine = myReportIds.includes(a.reportId) ? 1 : 0;
    const bMine = myReportIds.includes(b.reportId) ? 1 : 0;
    return bMine - aMine;
  });

  const inProgress = ordered.filter((r) => r.status !== 'RESOLVED');
  const resolved = ordered.filter((r) => r.status === 'RESOLVED');
  const visible = tab === 'ALL' ? ordered : tab === 'IN_PROGRESS' ? inProgress : resolved;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold tracking-tight text-foreground">Your field notes</h1>

      {/* Segmented tabs matching 24-my-reports.png */}
      <div className="grid grid-cols-3 rounded-lg border border-border bg-secondary p-1 text-xs font-medium">
        {[
          { key: 'ALL', label: `All ${ordered.length}` },
          { key: 'IN_PROGRESS', label: `In progress ${inProgress.length}` },
          { key: 'RESOLVED', label: `Resolved ${resolved.length}` },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-md py-1.5 transition-colors ${
              tab === item.key
                ? 'bg-card font-semibold text-foreground shadow-xs'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-lg border border-border bg-card" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-6 text-center text-sm text-muted-foreground">
          No reports in this filter yet.
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {visible.map((rep) => (
            <Link
              key={rep.reportId}
              to={`/reports/${encodeURIComponent(rep.reportId)}`}
              className="flex items-start gap-3 p-4 transition-colors hover:bg-secondary/40"
            >
              <CategoryIconChip category={rep.category} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="truncate text-sm font-semibold text-foreground">{rep.title}</div>
                  {myReportIds.includes(rep.reportId) && (
                    <span className="rounded bg-primary/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-primary">
                      Yours
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {rep.locality} · {formatRelativeTime(rep.createdAt)}
                </div>
                <div className="mt-2 flex items-center gap-2.5">
                  <StatusBadge status={rep.status} />
                  <span className="text-[11px] text-muted-foreground">
                    {rep.updateCount || 1} updates
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
