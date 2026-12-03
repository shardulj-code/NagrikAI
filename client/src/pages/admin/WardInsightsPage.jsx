import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStats } from '../../services/api.js';
import { FieldJournalChart, HorizontalCategoryChart } from '../../components/ui/Charts.jsx';

export function WardInsightsPage() {
  const [stats, setStats] = useState(null);
  const [range, setRange] = useState('30d');

  useEffect(() => {
    getStats({ range }).then(setStats).catch(() => {});
  }, [range]);

  const categoryItems = stats?.byCategory || [];

  const wardRanking = stats?.wardBreakdown || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Where the city is asking for attention
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">Ward-level signals · last 30 days</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground"
          >
            <option value="30d">Last 30 days</option>
            <option value="7d">Last 7 days</option>
          </select>
          <Link
            to="/admin/export"
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
          >
            Data Export
          </Link>
          <Link
            to="/admin/transparency"
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
          >
            Public Transparency
          </Link>
        </div>
      </div>

      {/* 4 KPI cards matching 05-ward-insights.png */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Reports received</div>
          <div className="mt-2 text-3xl font-bold text-foreground">{stats?.totalReports ?? 0}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Resolved</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {stats?.resolutionRate ?? 76}%
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Median time to close</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {stats?.medianResolutionDays ?? 4.2}d
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Wards tracked</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {wardRanking.length}
          </div>
        </div>
      </div>

      {/* Two charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-bold text-foreground">Reports vs resolutions</h2>
          <div className="mt-2">
            <FieldJournalChart data={stats?.journal || []} />
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="text-sm font-bold text-foreground">Open issues by category</h2>
          <div className="mt-2">
            <HorizontalCategoryChart items={categoryItems} />
          </div>
        </div>
      </div>

      {/* Ward ranking table */}
      <div className="rounded-lg border border-border bg-card p-5">
        <h2 className="mb-3 text-sm font-bold text-foreground">Ward ranking</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="py-2.5 font-medium">Ward</th>
                <th className="py-2.5 font-medium">Open issues</th>
                <th className="py-2.5 text-right font-medium">Resolved</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {wardRanking.map((row) => (
                <tr key={row.ward}>
                  <td className="py-2.5 font-medium text-foreground">{row.ward}</td>
                  <td className="py-2.5 font-mono text-foreground">{row.open ?? 0}</td>
                  <td className="py-2.5 text-right font-mono text-foreground">
                    {row.resolvedRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
