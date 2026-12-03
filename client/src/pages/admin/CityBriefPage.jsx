import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { getStats, listReports } from '../../services/api.js';
import { formatRelativeTime, getCategoryMeta } from '../../utils/puneData.js';
import { SeverityBadge } from '../../components/ui/Badges.jsx';
import { FieldJournalChart } from '../../components/ui/Charts.jsx';
import { PuneMap } from '../../components/ui/PuneMap.jsx';

export function CityBriefPage() {
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);

  useEffect(() => {
    getStats().then(setStats).catch(() => {});
    listReports({ limit: 20 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const journalData = stats?.journal || [];

  const closerLook = reports.slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Page Header matching 01-city-brief.png */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            The city, in the clear.
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">{todayFormatted}</p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          <span>New report</span>
        </Link>
      </div>

      {/* 4 KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Open reports</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-foreground">{stats?.openReports ?? 0}</span>
            <span className="text-xs text-muted-foreground">live Pune queue</span>
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Resolved</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {stats?.resolvedTotal ?? 0}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">High severity</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {stats?.highSeverity ?? 0}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Median resolution</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-foreground">
              {stats?.medianResolutionDays ?? 4.2}
            </span>
            <span className="text-xs text-muted-foreground">days</span>
          </div>
        </div>
      </div>

      {/* Field journal + Ward activity */}
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-bold text-foreground">Field journal</h2>
          <p className="text-xs text-muted-foreground">Reports opened vs resolved · last 7 days</p>
          <div className="mt-3">
            <FieldJournalChart data={journalData} />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 flex flex-col">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-foreground">Ward activity</h2>
              <p className="text-xs text-muted-foreground">Active reports across Pune</p>
            </div>
            <Link to="/admin/map" className="text-xs font-medium text-primary hover:underline">
              Full map
            </Link>
          </div>
          <PuneMap reports={reports} heightClass="h-56 flex-1" zoom={12} />
        </div>
      </div>

      {/* Needs a closer look table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Needs a closer look</h2>
          <Link to="/admin/reports" className="text-xs font-medium text-primary hover:underline">
            View all reports
          </Link>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Report</th>
                <th className="px-4 py-3 font-medium">Location</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 text-right font-medium">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {closerLook.map((rep) => (
                <tr key={rep.reportId} className="hover:bg-secondary/30">
                  <td className="px-4 py-3 font-semibold text-foreground">
                    <Link to={`/admin/reports/${encodeURIComponent(rep.reportId)}`} className="hover:text-primary">
                      {rep.title || getCategoryMeta(rep.category).label}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{rep.locality}</td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={rep.severity} />
                  </td>
                  <td className="px-4 py-3 text-right text-muted-foreground">
                    {formatRelativeTime(rep.updatedAt || rep.createdAt)}
                  </td>
                </tr>
              ))}
              {closerLook.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                    No open reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
