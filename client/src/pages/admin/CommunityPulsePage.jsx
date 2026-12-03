import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listReports } from '../../services/api.js';
import { SimpleBarChart } from '../../components/ui/Charts.jsx';
import { formatRelativeTime } from '../../utils/puneData.js';

export function CommunityPulsePage() {
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    listReports({ limit: 40 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const filtered = reports.filter(
    (r) =>
      !search.trim() ||
      r.citizenDescription?.toLowerCase().includes(search.toLowerCase()) ||
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.locality?.toLowerCase().includes(search.toLowerCase())
  );

  const totalConfirmations = reports.reduce((acc, r) => acc + (r.supporters || 1), 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          What residents are saying
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Community updates and neighbor confirmations across Pune
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search updates"
          className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground"
        />
      </div>

      {/* 4 KPI cards matching 15-community-pulse.png */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Resident reports</div>
          <div className="mt-2 text-3xl font-bold text-foreground">{reports.length}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Neighbor confirmations</div>
          <div className="mt-2 text-3xl font-bold text-chart-1">{totalConfirmations}</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">In review</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {reports.filter((r) => r.status === 'IN_REVIEW').length}
          </div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-xs text-muted-foreground">Resolved</div>
          <div className="mt-2 text-3xl font-bold text-foreground">
            {reports.filter((r) => r.status === 'RESOLVED').length}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-foreground">Community feed</h2>
            <span className="text-xs text-muted-foreground">Chronological</span>
          </div>

          {filtered.slice(0, 5).map((rep) => (
            <div key={rep.reportId} className="rounded-lg border border-border bg-card p-4 space-y-3">
              <p className="text-sm text-foreground">&ldquo;{rep.citizenDescription}&rdquo;</p>
              <div className="text-xs text-muted-foreground">
                {rep.locality} · {formatRelativeTime(rep.createdAt)}
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold underline text-foreground">{rep.title}</span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px]">
                    {rep.supporters || 1} confirmations
                  </span>
                </div>
                <Link
                  to={`/admin/reports/${encodeURIComponent(rep.reportId)}`}
                  className="rounded border border-border bg-secondary px-3 py-1 font-medium text-foreground hover:bg-secondary/70"
                >
                  Review
                </Link>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-card p-5 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-foreground">Most discussed this week</h2>
            <div className="mt-3 divide-y divide-border text-xs">
              {reports.slice(0, 3).map((r) => (
                <div key={r.reportId} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="font-semibold text-foreground">{r.title}</div>
                    <div className="text-muted-foreground">{r.locality}</div>
                  </div>
                  <span className="font-mono font-semibold text-foreground">
                    {r.supporters || 1} follows
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-foreground">Engagement</h3>
            <SimpleBarChart
              color="var(--chart-2)"
              heightClass="h-32"
              items={[
                { label: 'Mon', value: 14 },
                { label: 'Tue', value: 19 },
                { label: 'Wed', value: 16 },
                { label: 'Thu', value: 24 },
                { label: 'Fri', value: 20 },
                { label: 'Sat', value: 28 },
                { label: 'Sun', value: 22 },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
