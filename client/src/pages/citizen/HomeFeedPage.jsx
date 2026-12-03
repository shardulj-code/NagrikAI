import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Info } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useT } from '../../utils/i18n.js';
import { listReports, getStats } from '../../services/api.js';
import { formatRelativeTime } from '../../utils/puneData.js';
import { EvidencePreview } from '../../components/ui/EvidencePreview.jsx';
import { StatusBadge } from '../../components/ui/Badges.jsx';

export function HomeFeedPage() {
  const { language, selectedWard } = useApp();
  const t = useT(language);
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      listReports({ limit: 5 }).catch(() => ({ reports: [] })),
      getStats().catch(() => null),
    ])
      .then(([repData, statData]) => {
        if (!active) return;
        setReports(repData.reports || []);
        setStats(statData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedWard.id]);

  const nearbyCount = stats?.openReports ?? reports.length;
  const resolvedCount = stats?.resolvedToday ?? 0;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{t.greeting}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">{t.neighborhoodToday}</p>
      </div>

      {/* Nearby summary pill */}
      <div className="rounded-lg border border-border bg-card px-4 py-3 text-sm font-medium text-foreground">
        <span>{nearbyCount} reports in Pune · </span>
        <span className="font-semibold text-chart-1">{resolvedCount} resolved recently</span>
      </div>

      {/* Primary CTA */}
      <Link
        to="/report"
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xs transition-opacity hover:opacity-95"
      >
        <Camera className="h-4 w-4" />
        <span>{t.reportSomething}</span>
      </Link>

      {/* Near you section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">{t.nearYou}</h2>
          <Link to="/map" className="text-xs font-medium text-primary hover:underline">
            View map
          </Link>
        </div>

        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-lg border border-border bg-card" />
            ))}
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-lg border border-border bg-card p-5 text-center text-sm text-muted-foreground">
            No neighborhood reports logged yet. Be the first to report an issue in {selectedWard.name}.
          </div>
        ) : (
          <div className="space-y-2.5">
            {reports.slice(0, 4).map((rep) => (
              <Link
                key={rep.reportId}
                to={`/reports/${encodeURIComponent(rep.reportId)}`}
                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-card p-3.5 transition-colors hover:bg-secondary/40"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <EvidencePreview category={rep.category} compact />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-foreground">{rep.title}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{rep.locality}</div>
                    <div className="mt-1 text-[11px] text-muted-foreground">
                      {rep.supporters || 1} neighbors following
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <StatusBadge status={rep.status} />
                  <span className="text-[11px] text-muted-foreground">
                    {formatRelativeTime(rep.createdAt)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* How the loop works */}
      <section className="space-y-3 pt-1">
        <h2 className="text-base font-bold text-foreground">{t.howLoopWorks}</h2>
        <div className="space-y-2.5 rounded-lg border border-border bg-card p-4">
          {[t.step1, t.step2, t.step3].map((stepText, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-xs font-semibold text-foreground">
                {idx + 1}
              </span>
              <span className="text-sm text-foreground">{stepText}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Non-government disclaimer */}
      <div className="flex items-start gap-2.5 rounded-lg border border-border bg-secondary/60 p-3.5 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>{t.disclaimer}</p>
      </div>
    </div>
  );
}
