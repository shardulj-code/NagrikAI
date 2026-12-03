import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listReports } from '../../services/api.js';
import { StatusBadge } from '../../components/ui/Badges.jsx';
import { formatRelativeTime } from '../../utils/puneData.js';

export function MobileNotificationsPage() {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    listReports({ limit: 8 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const todayItems = reports.slice(0, 2);
  const earlierItems = reports.slice(2, 5);

  const UpdateCard = ({ report }) => (
    <div className="space-y-1.5 p-4">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-primary" />
          {formatRelativeTime(report.updatedAt || report.createdAt)}
        </span>
        <StatusBadge status={report.status} />
      </div>
      <div className="text-sm font-semibold text-foreground">
        {report.latestNote || `${report.title} (${report.reportId}) updated`}
      </div>
      <Link
        to={`/reports/${encodeURIComponent(report.reportId)}`}
        className="inline-block text-xs font-medium text-muted-foreground hover:text-primary"
      >
        View report
      </Link>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">Updates from the street</h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {reports.length} updates across your followed reports.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold text-muted-foreground">Today</h2>
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {todayItems.length > 0 ? (
            todayItems.map((r) => <UpdateCard key={r.reportId} report={r} />)
          ) : (
            <div className="p-4 text-xs text-muted-foreground">No updates today.</div>
          )}
        </div>
      </section>

      {earlierItems.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold text-muted-foreground">Earlier</h2>
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {earlierItems.map((r) => (
              <UpdateCard key={r.reportId} report={r} />
            ))}
          </div>
        </section>
      )}

      <div className="text-center pt-1">
        <Link to="/profile" className="text-xs font-medium text-muted-foreground hover:text-foreground">
          Notification settings
        </Link>
      </div>
    </div>
  );
}
