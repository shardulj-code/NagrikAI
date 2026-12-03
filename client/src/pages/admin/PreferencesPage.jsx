import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { PUNE_WARDS } from '../../utils/puneData.js';

export function PreferencesPage() {
  const { language, setLanguage, selectedWardId, setSelectedWardId } = useApp();
  const [workspaceName, setWorkspaceName] = useState('NagrikAI Pune Field Desk');
  const [highSeverityAlert, setHighSeverityAlert] = useState(true);
  const [slaDigest, setSlaDigest] = useState(true);
  const [dailyBrief, setDailyBrief] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  const handleSave = () => {
    setSavedNotice('Workspace preferences saved locally.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const Toggle = ({ checked, onChange }) => (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
        checked ? 'bg-primary' : 'bg-secondary border border-border'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );

  return (
    <div className="max-w-4xl space-y-5">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Set up your field desk.</h1>

      {/* Workspace Card matching 06-preferences.png */}
      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-foreground">Workspace</h2>
          <p className="text-xs text-muted-foreground">
            Set the workspace details and default area for your team.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <div>
            <label className="block text-xs font-semibold text-foreground">Workspace name</label>
            <input
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-border bg-secondary/70 px-3 py-2 text-xs text-foreground"
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              This is the name of your Pune workspace.
            </p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground">Default ward</label>
            <select
              value={selectedWardId}
              onChange={(e) => setSelectedWardId(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground"
            >
              {PUNE_WARDS.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.code} · {w.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-muted-foreground">
              The ward shown first when you open the field desk.
            </p>
          </div>
        </div>
      </div>

      {/* Notifications Card */}
      <div className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-foreground">Notifications</h2>
          <p className="text-xs text-muted-foreground">
            Choose which updates reach your field desk.
          </p>
        </div>

        <div className="divide-y divide-border text-xs">
          <div className="flex items-center justify-between py-3">
            <div>
              <div className="font-semibold text-foreground">High-severity reports immediately</div>
              <div className="text-muted-foreground">
                Get an alert as soon as a high-severity report is filed.
              </div>
            </div>
            <Toggle checked={highSeverityAlert} onChange={setHighSeverityAlert} />
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <div className="font-semibold text-foreground">Overdue SLA digest · 8:30 AM</div>
              <div className="text-muted-foreground">
                Receive a morning summary of reports past their SLA.
              </div>
            </div>
            <Toggle checked={slaDigest} onChange={setSlaDigest} />
          </div>

          <div className="flex items-center justify-between py-3">
            <div>
              <div className="font-semibold text-foreground">Daily field brief</div>
              <div className="text-muted-foreground">
                Get a daily roundup of activity across your field desk.
              </div>
            </div>
            <Toggle checked={dailyBrief} onChange={setDailyBrief} />
          </div>
        </div>
      </div>

      {/* Language & access */}
      <div className="rounded-lg border border-border bg-card p-6 space-y-3">
        <div>
          <h2 className="text-sm font-bold text-foreground">Language &amp; access</h2>
          <p className="text-xs text-muted-foreground">
            Choose the language used across your workspace.
          </p>
        </div>

        <div className="inline-flex rounded-md border border-border bg-secondary p-0.5 text-xs">
          {[
            { code: 'en', label: 'English' },
            { code: 'mr', label: 'मराठी' },
            { code: 'hi', label: 'हिन्दी' },
          ].map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLanguage(l.code)}
              className={`rounded px-3 py-1.5 font-medium ${
                language === l.code ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-md border border-chart-1/35 bg-chart-1/10 px-4 py-2 text-xs font-medium text-chart-1">
          {savedNotice}
        </div>
      )}

      <div className="flex items-center justify-end gap-4">
        <button
          type="button"
          onClick={() => setWorkspaceName('NagrikAI Pune Field Desk')}
          className="text-xs font-semibold text-foreground hover:text-primary"
        >
          Discard changes
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
        >
          Save preferences
        </button>
      </div>
    </div>
  );
}
