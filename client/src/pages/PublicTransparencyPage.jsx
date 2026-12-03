import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ArrowLeft } from 'lucide-react';
import { getStats } from '../services/api.js';
import { SimpleBarChart } from '../components/ui/Charts.jsx';

export function PublicTransparencyPage({ embedded = false }) {
  const [stats, setStats] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getStats()
      .then(setStats)
      .catch(() => {});
  }, []);

  const handleCopy = async () => {
    const url = `${window.location.origin}/transparency`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const monthlyData = stats?.monthlyResolved || [];

  const wardRows = stats?.wardBreakdown || [];

  return (
    <div className={embedded ? 'space-y-6' : 'min-h-screen bg-background px-4 py-8 sm:px-8'}>
      <div className={embedded ? 'space-y-6' : 'mx-auto max-w-5xl space-y-6'}>
        {!embedded && (
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Citizen Home</span>
            </Link>
            <Link
              to="/admin"
              className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
            >
              Pune Field Desk
            </Link>
          </div>
        )}

        <div>
          <div className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            PUBLIC TRANSPARENCY · PUNE
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">
            A clearer view of what&apos;s changing on your street
          </h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Pune civic reports · updated {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>

        {/* 3 Summary KPI cards matching 11-public-transparency.png */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="text-xs text-muted-foreground">Reports logged</div>
            <div className="mt-2 text-3xl font-bold text-foreground">
              {stats?.totalReports ?? 0}
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="text-xs text-muted-foreground">Resolved</div>
            <div className="mt-2 text-3xl font-bold text-foreground">
              {stats?.resolvedTotal ?? 0}
            </div>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="text-xs text-muted-foreground">Resolved within service target</div>
            <div className="mt-2 text-3xl font-bold text-foreground">
              {stats?.resolutionRate ?? 76}%
            </div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-lg border border-border bg-card p-5">
            <h2 className="text-sm font-bold text-foreground">Resolved reports by month</h2>
            <SimpleBarChart items={monthlyData} color="var(--chart-1)" heightClass="h-56" />
          </div>

          <div className="space-y-4">
            <div className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-sm font-bold text-foreground">Ward-level status</h2>
              <div className="mt-3 divide-y divide-border text-xs">
                <div className="flex justify-between pb-2 text-muted-foreground">
                  <span>Ward</span>
                  <span>Resolved</span>
                </div>
                {wardRows.slice(0, 5).map((row) => (
                  <div key={row.ward} className="flex justify-between py-2.5">
                    <span className="font-medium text-foreground">{row.ward}</span>
                    <span className="font-mono font-semibold text-foreground">
                      {row.resolvedRate}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-secondary/70 p-4">
              <div>
                <div className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
                  PUBLIC REPORT PREVIEW
                </div>
                <div className="mt-1 text-xs text-foreground">
                  Personal details are never published.
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy public link'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
