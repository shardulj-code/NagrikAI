import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { adminUpdateReport, getReport } from '../../services/api.js';
import { getCategoryMeta } from '../../utils/puneData.js';
import { SeverityBadge, StatusBadge } from '../../components/ui/Badges.jsx';
import { EvidencePreview } from '../../components/ui/EvidencePreview.jsx';
import { PuneMap } from '../../components/ui/PuneMap.jsx';

export function ReportDetailPage() {
  const { id } = useParams();
  const decodedId = decodeURIComponent(id || '');

  const [report, setReport] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [note, setNote] = useState('');
  const [assignedTeam, setAssignedTeam] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const load = () => {
    getReport(decodedId)
      .then((res) => {
        setReport(res.report);
        setUpdates(res.updates || []);
        setAssignedTeam(res.report.assignedTeam || getCategoryMeta(res.report.category).team);
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (decodedId) load();
  }, [decodedId]);

  const handleUpdate = async (patch) => {
    setBusy(true);
    setMessage('');
    try {
      const res = await adminUpdateReport(decodedId, patch);
      setReport(res.report);
      setUpdates(res.updates || []);
      setMessage('Report updated in backend.');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to update report.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    await handleUpdate({ note: note.trim() });
    setNote('');
  };

  if (!report) {
    return (
      <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
        Loading report {decodedId}...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header matching 03-report-detail.png */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link to="/admin/reports" className="hover:text-foreground">
              Report
            </Link>
            <span>&gt;</span>
            <span className="font-mono">{report.reportId}</span>
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground">{report.title}</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Submitted {new Date(report.createdAt).toLocaleString('en-IN')} · {report.locality}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={report.status} />
          <SeverityBadge severity={report.severity} />
          <button
            type="button"
            disabled={busy}
            onClick={() => handleUpdate({ status: 'ASSIGNED', assignedTeam })}
            className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
          >
            Assign
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleUpdate({ status: 'VERIFIED', note: 'Verified by Field Desk admin' })}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
          >
            Mark verified
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleUpdate({ status: 'RESOLVED', note: 'Marked resolved by Field Desk' })}
            className="rounded-md border border-border bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary/70"
          >
            Resolve
          </button>
        </div>
      </div>

      {message && (
        <div className="rounded-md border border-border bg-secondary px-3 py-2 text-xs text-foreground">
          {message}
        </div>
      )}

      {/* Two-column layout matching 03-report-detail.png */}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          <EvidencePreview category={report.category} title={report.title} />

          <div className="rounded-lg border border-border bg-card p-5 space-y-2">
            <h2 className="text-sm font-bold text-foreground">Description</h2>
            <p className="text-sm text-foreground">{report.citizenDescription}</p>
            {report.aiDescription && (
              <div className="mt-3 rounded-md border border-border bg-secondary/50 p-3 text-xs text-muted-foreground">
                <strong className="text-foreground">Gemini AI observation:</strong>{' '}
                {report.aiDescription}
              </div>
            )}
          </div>

          {report.complaintText && (
            <div className="rounded-lg border border-border bg-card p-5 space-y-2">
              <h2 className="text-sm font-bold text-foreground">
                Multilingual complaint ({(report.language || 'en').toUpperCase()})
              </h2>
              <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/90">
                {report.complaintText}
              </p>
            </div>
          )}

          <div className="rounded-lg border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-foreground">Location</h2>
            <PuneMap
              reports={[report]}
              center={[report.coordinates?.lat || 18.5284, report.coordinates?.lng || 73.8414]}
              zoom={14}
              heightClass="h-52"
            />
          </div>
        </div>

        {/* Right sidebar cards */}
        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-foreground">Report details</h2>
            <div>
              <div className="text-muted-foreground">Owner</div>
              <select
                value={assignedTeam}
                onChange={(e) => setAssignedTeam(e.target.value)}
                className="mt-1 w-full rounded border border-border bg-background px-2.5 py-1.5 font-semibold text-foreground"
              >
                <option value="Roads & Works">Roads & Works</option>
                <option value="Sanitation">Sanitation</option>
                <option value="Electrical">Electrical</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Footpaths">Footpaths</option>
                <option value="Parks & Trees">Parks & Trees</option>
              </select>
            </div>
            <div>
              <div className="text-muted-foreground">SLA target</div>
              <div className="mt-0.5 font-semibold text-foreground">Within 24 hours</div>
            </div>
            <div>
              <div className="text-muted-foreground">Supporters</div>
              <div className="mt-0.5 font-semibold text-foreground">{report.supporters || 1}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Language</div>
              <div className="mt-0.5 font-semibold text-foreground">
                {(report.language || 'en').toUpperCase()}
              </div>
            </div>
          </div>

          <form onSubmit={handleAddNote} className="rounded-lg border border-border bg-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-foreground">Internal note</h2>
            <div>
              <label className="block text-xs font-medium text-foreground">Note</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add an internal note"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">
                Appends to the report status history log.
              </p>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              Add note
            </button>
          </form>

          <div className="rounded-lg border border-border bg-card p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-foreground">Status history</h2>
            <div className="space-y-2 text-xs">
              {updates.map((u, idx) => (
                <div key={u.id || idx} className="border-l-2 border-primary/50 pl-3 py-0.5">
                  <div className="font-semibold text-foreground">{u.message}</div>
                  {u.previousStatus && u.newStatus && (
                    <div className="font-mono text-[11px] text-primary">
                      {u.previousStatus} → {u.newStatus}
                    </div>
                  )}
                  <div className="text-[11px] text-muted-foreground">
                    {u.actor || 'System'}
                    {u.adminUid ? ` (${u.adminUid})` : ''} ·{' '}
                    {new Date(u.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
