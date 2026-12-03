import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listReports, getStats } from '../../services/api.js';

export function SlaMonitorPage() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [range, setRange] = useState('30');

  useEffect(() => {
    listReports({ limit: 50 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
    getStats().then(setStats).catch(() => {});
  }, [range]);

  const highReports = reports.filter((r) => r.status !== 'RESOLVED');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs text-muted-foreground">NagrikAI SLA Monitor</div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Time is part of the promise
          </h1>
        </div>
        <div>
          <div className="text-[11px] text-muted-foreground mb-1">Date range</div>
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground"
          >
            <option value="30">30 days</option>
            <option value="7">7 days</option>
          </select>
        </div>
      </div>

      {/* 4 KPI cards matching 08-sla-monitor.png */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">High priority open</div>
          <div className="mt-2 text-3xl font-bold text-destructive">{stats?.highSeverity ?? 0}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Open queue</div>
          <div className="mt-2 text-3xl font-bold text-foreground">{stats?.openReports ?? 0}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Within target</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {stats?.resolutionRate ?? 76}%
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Median close</div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-foreground">
              {stats?.medianResolutionDays ?? 4.2}
            </span>
            <span className="text-xs text-muted-foreground">days</span>
          </div>
        </div>
      </div>

      {/* Distribution + Escalation rules */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-foreground">SLA distribution by severity</h2>
          <div className="grid grid-cols-4 overflow-hidden rounded border border-border text-xs font-medium">
            <div className="bg-secondary p-4 text-foreground">Critical</div>
            <div className="bg-card p-4 text-foreground border-l border-border">High</div>
            <div className="bg-secondary p-4 text-foreground border-l border-border">Medium</div>
            <div className="bg-card p-4 text-foreground border-l border-border">Low</div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-foreground">Escalation rules</h2>
          <div className="flex justify-between border-b border-border pb-2.5">
            <span className="text-muted-foreground">Initial response</span>
            <span className="font-semibold text-foreground">Within 1 hour</span>
          </div>
          <div className="flex justify-between border-b border-border pb-2.5">
            <span className="text-muted-foreground">Department review</span>
            <span className="font-semibold text-foreground">Within 4 hours</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">City escalation</span>
            <span className="font-semibold text-foreground">After 24 hours</span>
          </div>
        </div>
      </div>

      {/* At-risk reports table */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-foreground">At-risk reports</h2>
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-secondary/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Report</th>
                <th className="px-4 py-3 font-medium">Locality</th>
                <th className="px-4 py-3 font-medium">Severity</th>
                <th className="px-4 py-3 text-right font-medium">SLA status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {highReports.slice(0, 6).map((rep) => (
                <tr key={rep.reportId} className="hover:bg-secondary/30">
                  <td className="px-4 py-3">
                    <Link to={`/admin/reports/${encodeURIComponent(rep.reportId)}`} className="hover:text-primary">
                      <div className="font-mono text-[11px] text-muted-foreground">{rep.reportId}</div>
                      <div className="font-semibold text-foreground">{rep.title}</div>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-foreground">{rep.locality}</td>
                  <td className="px-4 py-3 text-foreground">{rep.severity}</td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`inline-block rounded border px-2 py-0.5 font-medium ${
                        rep.severity === 'HIGH'
                          ? 'border-destructive/40 text-destructive'
                          : 'border-border bg-secondary text-foreground'
                      }`}
                    >
                      {rep.severity === 'HIGH' ? 'Priority due' : 'Approaching'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
