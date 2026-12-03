import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { adminUpdateReport, listReports } from '../../services/api.js';
import { EvidencePreview } from '../../components/ui/EvidencePreview.jsx';

export function VerificationDeskPage() {
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('PENDING');
  const [busyId, setBusyId] = useState('');

  const load = () => {
    listReports({ limit: 50 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const pending = reports.filter((r) => r.status === 'NEW' || r.status === 'ASSIGNED');
  const secondLook = reports.filter((r) => r.status === 'IN_REVIEW');
  const verified = reports.filter((r) => r.status === 'VERIFIED' || r.status === 'RESOLVED');

  const visible = tab === 'PENDING' ? pending : tab === 'REVIEW' ? secondLook : verified;

  const handleVerify = async (reportId, status, note) => {
    setBusyId(reportId);
    try {
      await adminUpdateReport(reportId, { status, note });
      load();
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Community verification
        </h1>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Check field updates before closing the loop.
        </p>
      </div>

      <div className="inline-flex rounded-md border border-border bg-secondary p-1 text-xs">
        {[
          { key: 'PENDING', label: `Pending ${pending.length}` },
          { key: 'REVIEW', label: `Needs second look ${secondLook.length}` },
          { key: 'VERIFIED', label: `Verified ${verified.length}` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded px-3 py-1 font-medium ${
              tab === t.key ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          {visible.slice(0, 5).map((rep) => (
            <div key={rep.reportId} className="rounded-lg border border-border bg-card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] text-muted-foreground">
                    {rep.reportId} · {rep.locality}
                  </div>
                  <h2 className="mt-0.5 text-base font-bold text-foreground">{rep.title}</h2>
                </div>
                <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px] font-medium">
                  {rep.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Before
                  </div>
                  <EvidencePreview category={rep.category} note="Original citizen report" />
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    After
                  </div>
                  <div className="flex h-full min-h-[120px] items-center justify-center rounded-lg border border-border bg-secondary/70 p-4 text-center text-xs text-muted-foreground">
                    {rep.status === 'VERIFIED' || rep.status === 'RESOLVED'
                      ? 'Verified resolved'
                      : 'After evidence'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busyId === rep.reportId}
                  onClick={() =>
                    handleVerify(rep.reportId, 'VERIFIED', 'Resolution verified on desk.')
                  }
                  className="rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  Verify resolution
                </button>
                <button
                  type="button"
                  disabled={busyId === rep.reportId}
                  onClick={() =>
                    handleVerify(rep.reportId, 'IN_REVIEW', 'Requested additional field evidence.')
                  }
                  className="rounded-md border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-secondary"
                >
                  Request another photo
                </button>
              </div>
            </div>
          ))}

          {visible.length === 0 && (
            <div className="rounded-lg border border-border bg-card p-6 text-center text-xs text-muted-foreground">
              No items in this verification queue.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-lg border border-border bg-card p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-foreground">Verification guidance</h2>
            {[
              'Compare field evidence with the original report.',
              'Confirm the update clearly shows the reported issue resolved.',
              'Request another photo if the evidence is unclear.',
            ].map((line, i) => (
              <div key={i} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="text-foreground/90">{line}</span>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border bg-card p-5 space-y-3 text-xs">
            <div>
              <h2 className="text-sm font-bold text-foreground">Audit trail</h2>
              <p className="text-muted-foreground">Recent activity</p>
            </div>
            <div className="space-y-2.5">
              {reports.slice(0, 4).map((r) => (
                <div key={r.reportId} className="flex items-start gap-2">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-primary" />
                  <div>
                    <div className="font-semibold text-foreground">
                      {r.reportId} · {r.status}
                    </div>
                    <div className="text-muted-foreground">{r.locality}</div>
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
