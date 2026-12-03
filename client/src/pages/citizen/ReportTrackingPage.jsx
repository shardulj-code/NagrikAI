import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, FileText, Copy, Check } from 'lucide-react';
import { confirmReport, getReport } from '../../services/api.js';
import { useApp } from '../../context/AppContext.jsx';
import { EvidencePreview } from '../../components/ui/EvidencePreview.jsx';
import { SeverityBadge, StatusBadge } from '../../components/ui/Badges.jsx';

export function ReportTrackingPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || '');
  const { followedReportIds, toggleFollowReport } = useApp();

  const [report, setReport] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [copiedComplaint, setCopiedComplaint] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    getReport(decodedId)
      .then((res) => {
        setReport(res.report);
        setUpdates(res.updates || []);
        setError('');
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Report not found.');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (decodedId) load();
  }, [decodedId]);

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      const res = await confirmReport(decodedId);
      setReport(res.report);
      if (res.updates) setUpdates(res.updates);
    } catch {
      // ignore duplicate
    } finally {
      setConfirming(false);
    }
  };

  const handleCopyComplaint = async () => {
    if (!report?.complaintText) return;
    await navigator.clipboard.writeText(report.complaintText);
    setCopiedComplaint(true);
    setTimeout(() => setCopiedComplaint(false), 2000);
  };

  if (loading) {
    return <div className="h-64 animate-pulse rounded-lg border border-border bg-card" />;
  }

  if (error || !report) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-center space-y-3">
        <div className="text-sm font-semibold text-foreground">{error || 'Report unavailable'}</div>
        <Link to="/" className="inline-block text-xs font-medium text-primary hover:underline">
          Return to home feed
        </Link>
      </div>
    );
  }

  const isFollowing = followedReportIds.includes(report.reportId);

  return (
    <div className="space-y-4">
      {/* Header matching 17-report-tracking.png */}
      <div className="flex items-start gap-2.5">
        <Link
          to="/my-reports"
          className="mt-1 rounded-md p-1 text-foreground hover:bg-secondary"
          aria-label="Back"
        >
          <ChevronLeft className="h-5 w-5" />
        </Link>
        <div>
          <div className="font-mono text-xs text-muted-foreground">{report.reportId}</div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">{report.title}</h1>
        </div>
      </div>

      {/* Evidence + Summary Card */}
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="p-3 pb-0">
          <EvidencePreview category={report.category} title={report.title} />
        </div>
        <div className="space-y-2 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={report.status} />
            <SeverityBadge severity={report.severity} />
          </div>
          <div className="text-sm font-medium text-foreground">
            {report.locality} · {report.ward || 'Pune'}
          </div>
          <div className="text-xs text-muted-foreground">
            Reported {new Date(report.createdAt).toLocaleString('en-IN')}
          </div>
          {report.citizenDescription && (
            <p className="pt-1 text-sm text-foreground/90">{report.citizenDescription}</p>
          )}
        </div>
      </div>

      {/* Report timeline */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <h2 className="text-sm font-bold text-foreground">Report timeline</h2>
        <div className="space-y-3">
          {updates.length > 0 ? (
            updates.map((u, idx) => (
              <div key={u.id || idx} className="flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                      idx < updates.length - 1 ? 'bg-primary' : 'bg-chart-1'
                    }`}
                  />
                  <div>
                    <div className="font-semibold text-foreground">{u.message}</div>
                    {u.actor && <div className="text-muted-foreground">{u.actor}</div>}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {new Date(u.createdAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          ) : (
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span className="font-semibold text-foreground">Received</span>
              </div>
              <span className="font-mono text-muted-foreground">
                {new Date(report.createdAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Multilingual formal complaint box */}
      {report.complaintText && (
        <div className="rounded-lg border border-border bg-card p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-foreground">
              <FileText className="h-3.5 w-3.5 text-primary" />
              <span>Generated formal complaint ({(report.language || 'en').toUpperCase()})</span>
            </div>
            <button
              type="button"
              onClick={handleCopyComplaint}
              className="inline-flex items-center gap-1 rounded border border-border bg-secondary px-2 py-1 text-[11px] font-medium text-foreground"
            >
              {copiedComplaint ? <Check className="h-3 w-3 text-chart-1" /> : <Copy className="h-3 w-3" />}
              <span>{copiedComplaint ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/90">
            {report.complaintText}
          </p>
        </div>
      )}

      {/* Status banner */}
      <div className="rounded-lg border border-border bg-secondary/70 px-4 py-3 text-xs text-foreground">
        {report.latestNote || 'Community report active; waiting for field verification.'}
      </div>

      {/* Follow & Neighbor confirmation */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-foreground">Follow updates</span>
          <button
            type="button"
            role="switch"
            aria-checked={isFollowing}
            onClick={() => toggleFollowReport(report.reportId)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
              isFollowing ? 'bg-primary' : 'bg-secondary border border-border'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                isFollowing ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          disabled={confirming}
          onClick={handleConfirm}
          className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-60"
        >
          {confirming ? 'Recording confirmation...' : 'Add a neighbor confirmation'}
        </button>

        <div className="text-xs text-muted-foreground">
          {report.supporters || 1} neighbors following
        </div>
      </div>
    </div>
  );
}
