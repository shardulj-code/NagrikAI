import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { Check, Share2 } from 'lucide-react';
import { getReport } from '../../services/api.js';
import { useApp } from '../../context/AppContext.jsx';
import { useT } from '../../utils/i18n.js';
import { getCategoryMeta, getSeverityLabel } from '../../utils/puneData.js';

export function ReportSubmittedPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || '');
  const location = useLocation();
  const { language } = useApp();
  const t = useT(language);

  const [report, setReport] = useState(location.state?.report || null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!report && decodedId) {
      getReport(decodedId)
        .then((res) => setReport(res.report))
        .catch(() => {});
    }
  }, [decodedId, report]);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/reports/${encodeURIComponent(decodedId)}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `NagrikAI ${decodedId}`,
          text: report?.title || 'Civic issue report in Pune',
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // user cancelled share
    }
  };

  const catMeta = getCategoryMeta(report?.category);

  return (
    <div className="space-y-6 pt-4 text-center">
      {/* Teal checkmark circle matching 23-report-submitted.png */}
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-chart-1/15 text-chart-1">
        <Check className="h-6 w-6 stroke-[2.5]" />
      </div>

      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Your report is on the map.
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Thanks, citizen. The {catMeta.team} queue will review it.
        </p>
      </div>

      {/* Summary card */}
      <div className="rounded-lg border border-border bg-card p-4 text-left space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-mono text-xs text-muted-foreground">
              {report?.reportId || decodedId}
            </div>
            <div className="mt-0.5 text-base font-bold text-foreground">
              {report?.title || 'Civic issue submitted'}
            </div>
            <div className="text-xs text-muted-foreground">{report?.locality || 'Pune'}</div>
          </div>
          <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-medium text-foreground">
            Received
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
          <div>
            <div className="text-muted-foreground">Submitted</div>
            <div className="mt-0.5 font-semibold text-foreground">
              {report?.createdAt
                ? new Date(report.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : 'Just now'}
            </div>
          </div>
          <div className="text-right">
            <div className="text-muted-foreground">Priority</div>
            <div className="mt-0.5 font-semibold text-destructive">
              {getSeverityLabel(report?.severity)}
            </div>
          </div>
        </div>

        {/* 3-step horizontal progress */}
        <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-center text-[11px]">
          <div className="flex flex-col items-center gap-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-chart-1 font-mono text-xs font-bold text-white">
              1
            </span>
            <span className="font-semibold text-foreground">Received</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary font-mono text-xs font-semibold text-muted-foreground">
              2
            </span>
            <span className="text-muted-foreground">Team review</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary font-mono text-xs font-semibold text-muted-foreground">
              3
            </span>
            <span className="text-muted-foreground">Field update</span>
          </div>
        </div>
      </div>

      <div className="space-y-2.5">
        <Link
          to={`/reports/${encodeURIComponent(decodedId)}`}
          className="block w-full rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xs hover:opacity-95"
        >
          {t.trackReport}
        </Link>

        <button
          type="button"
          onClick={handleShare}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
        >
          <Share2 className="h-4 w-4" />
          <span>{copied ? 'Link copied!' : t.shareNeighbors}</span>
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        Your report metadata is shared for community visibility. Images are never stored permanently.
      </p>
    </div>
  );
}
