import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, MapPin, Users } from 'lucide-react';
import { listReports } from '../../services/api.js';
import { formatRelativeTime } from '../../utils/puneData.js';

export function OperationsInboxPage() {
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('ALL');
  const [readIds, setReadIds] = useState([]);

  useEffect(() => {
    listReports({ limit: 15 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const visible = reports.filter((r) => {
    if (tab === 'UNREAD') return !readIds.includes(r.reportId);
    if (tab === 'ASSIGNED') return r.status === 'ASSIGNED' || r.status === 'IN_REVIEW';
    return true;
  });

  return (
    <div className="max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Signals for your shift</h1>
        <button
          type="button"
          onClick={() => setReadIds(reports.map((r) => r.reportId))}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
        >
          Mark all read
        </button>
      </div>

      <div className="inline-flex rounded-md border border-border bg-secondary p-1 text-xs">
        {[
          { key: 'ALL', label: `All ${reports.length}` },
          { key: 'UNREAD', label: `Unread ${Math.max(0, reports.length - readIds.length)}` },
          {
            key: 'ASSIGNED',
            label: `Assigned ${reports.filter((r) => r.status === 'ASSIGNED' || r.status === 'IN_REVIEW').length}`,
          },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded px-3 py-1 font-medium ${
              tab === t.key ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        <div className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Today
        </div>
        {visible.map((rep) => {
          const isHigh = rep.severity === 'HIGH';
          const isResolved = rep.status === 'RESOLVED' || rep.status === 'VERIFIED';
          return (
            <div key={rep.reportId} className="flex items-center justify-between gap-4 p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                  {isHigh ? (
                    <AlertTriangle className="h-4 w-4 text-chart-2" />
                  ) : isResolved ? (
                    <CheckCircle2 className="h-4 w-4 text-chart-1" />
                  ) : rep.status === 'ASSIGNED' ? (
                    <Users className="h-4 w-4" />
                  ) : (
                    <MapPin className="h-4 w-4" />
                  )}
                </span>
                <div className="text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-foreground">
                      {formatRelativeTime(rep.updatedAt || rep.createdAt)}
                    </span>
                    <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px]">
                      {isHigh ? 'High priority' : rep.status}
                    </span>
                  </div>
                  <div className="mt-1 text-foreground">
                    {rep.title} ({rep.reportId}) in {rep.locality}.
                  </div>
                </div>
              </div>
              <Link
                to={`/admin/reports/${encodeURIComponent(rep.reportId)}`}
                className="shrink-0 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-primary hover:bg-secondary/70"
              >
                Open report
              </Link>
            </div>
          );
        })}
        {visible.length === 0 && (
          <div className="p-6 text-center text-xs text-muted-foreground">No shift alerts in this filter.</div>
        )}
      </div>
    </div>
  );
}
