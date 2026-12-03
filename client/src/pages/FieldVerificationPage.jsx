import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Lock } from 'lucide-react';
import { adminUpdateReport, listReports } from '../services/api.js';
import { useApp } from '../context/AppContext.jsx';
import { EvidencePreview } from '../components/ui/EvidencePreview.jsx';
import { PuneMap } from '../components/ui/PuneMap.jsx';
import { getCategoryMeta } from '../utils/puneData.js';

export function FieldVerificationPage() {
  const { adminUser } = useApp();
  const [reports, setReports] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const load = () => {
    listReports({ limit: 30 })
      .then((res) => {
        const rows = res.reports || [];
        setReports(rows);
        if (!selectedId && rows.length > 0) setSelectedId(rows[0].reportId);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = reports.filter(
    (r) =>
      !search.trim() ||
      r.title?.toLowerCase().includes(search.toLowerCase()) ||
      r.reportId?.toLowerCase().includes(search.toLowerCase()) ||
      r.locality?.toLowerCase().includes(search.toLowerCase())
  );

  const selected = filtered.find((r) => r.reportId === selectedId) || filtered[0] || null;

  const handleAction = async (status, defaultMsg) => {
    if (!selected) return;
    setBusy(true);
    setFeedback('');
    try {
      await adminUpdateReport(selected.reportId, {
        status,
        note: note.trim() || defaultMsg,
      });
      setNote('');
      setFeedback(`Updated ${selected.reportId} to ${status}.`);
      load();
    } catch (err) {
      setFeedback(
        err.response?.data?.error ||
          'Admin sign-in required to update report status. Sign in via Pune Field Desk.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-[calc(100vh-61px)] md:grid-cols-[300px_1fr]">
      {/* Middle queue pane matching 25-field-verification.png */}
      <section className="border-r border-border bg-background p-5 space-y-4">
        <h2 className="text-base font-bold text-foreground">Needs a field check</h2>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reports"
            className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground"
          />
        </div>

        <div className="space-y-2">
          {filtered.slice(0, 8).map((rep) => {
            const active = selected?.reportId === rep.reportId;
            return (
              <button
                key={rep.reportId}
                type="button"
                onClick={() => setSelectedId(rep.reportId)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  active
                    ? 'border-primary/60 bg-primary/10'
                    : 'border-border bg-card hover:bg-secondary/50'
                }`}
              >
                <div className="font-mono text-[11px] text-muted-foreground">{rep.reportId}</div>
                <div className="mt-0.5 truncate text-sm font-semibold text-foreground">
                  {rep.title}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Right detail pane */}
      <section className="bg-background p-6">
        {!selected ? (
          <div className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            Select a report from the queue to inspect field verification details.
          </div>
        ) : (
          <div className="max-w-lg space-y-4">
            <div>
              <h2 className="text-xl font-bold text-foreground">{selected.title}</h2>
              <div className="mt-0.5 text-xs text-muted-foreground">{selected.locality}</div>
              <div className="text-[11px] text-muted-foreground">
                Logged {new Date(selected.createdAt).toLocaleString('en-IN')}
              </div>
            </div>

            {!adminUser && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-secondary/70 px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Lock className="h-3.5 w-3.5 text-primary" />
                  Sign in as an authorized reviewer to save changes.
                </span>
                <Link to="/admin/login" className="font-semibold text-primary hover:underline">
                  Admin sign-in
                </Link>
              </div>
            )}

            {/* Before / After slots matching 25-field-verification.png */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Before
                </div>
                <EvidencePreview category={selected.category} note="Before evidence" />
              </div>
              <div className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  After
                </div>
                <div className="flex h-full min-h-[120px] items-center justify-center rounded-lg border border-border bg-secondary/70 p-4 text-center text-xs text-muted-foreground">
                  {selected.status === 'RESOLVED' || selected.status === 'VERIFIED'
                    ? 'Resolution confirmed by reviewer'
                    : 'After · awaiting field check'}
                </div>
              </div>
            </div>

            <PuneMap
              reports={[selected]}
              center={[selected.coordinates?.lat || 18.5284, selected.coordinates?.lng || 73.8414]}
              zoom={14}
              heightClass="h-36"
              interactive={false}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-foreground">Reviewer note</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Record field observations or verification guidance..."
                className="w-full rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-card p-4 text-xs">
              <div>
                <div className="text-muted-foreground">Team</div>
                <div className="mt-0.5 font-semibold text-foreground">
                  {getCategoryMeta(selected.category).team}
                </div>
              </div>
              <div>
                <div className="text-muted-foreground">Reported</div>
                <div className="mt-0.5 font-semibold text-foreground">
                  {new Date(selected.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                  })}
                </div>
              </div>
              <div className="col-span-2 pt-1">
                <div className="text-muted-foreground">Following</div>
                <div className="mt-0.5 font-semibold text-foreground">
                  {selected.supporters || 1} neighbors following
                </div>
              </div>
            </div>

            {feedback && (
              <div className="rounded-md border border-border bg-secondary px-3 py-2 text-xs text-foreground">
                {feedback}
              </div>
            )}

            <div className="space-y-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction('IN_REVIEW', 'Requested clearer follow-up evidence.')}
                className="w-full rounded-md border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground hover:bg-secondary"
              >
                Request another photo
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction('VERIFIED', 'Field verification confirmed.')}
                className="w-full rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95"
              >
                Verify resolution
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
