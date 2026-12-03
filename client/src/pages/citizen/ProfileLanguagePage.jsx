import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { LANGUAGES } from '../../utils/i18n.js';

export function ProfileLanguagePage() {
  const { language, setLanguage, selectedWard, myReportIds, followedReportIds } = useApp();
  const [notifyUpdates, setNotifyUpdates] = useState(true);
  const [notifyDigest, setNotifyDigest] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold tracking-tight text-foreground">Your account</h1>

      {/* Profile Summary Card matching 20-profile-language.png */}
      <div className="rounded-lg border border-border bg-card p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary font-mono text-sm font-semibold text-foreground">
            MK
          </div>
          <div>
            <div className="text-sm font-bold text-foreground">Citizen Reporter</div>
            <div className="text-xs text-muted-foreground">
              Resident of {selectedWard.name}, {selectedWard.city}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-border pt-3">
          <div>
            <div className="text-lg font-bold text-foreground">{myReportIds.length}</div>
            <div className="text-xs text-muted-foreground">Reports submitted</div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{followedReportIds.length}</div>
            <div className="text-xs text-muted-foreground">Reports followed</div>
          </div>
        </div>
      </div>

      {/* Neighborhood & Language */}
      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        <div className="p-4">
          <div className="text-xs font-semibold text-foreground">Neighborhood</div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            {selectedWard.code} · {selectedWard.name}
          </div>
        </div>

        <div className="p-4 space-y-2.5">
          <div>
            <div className="text-xs font-semibold text-foreground">Language</div>
            <div className="text-xs text-muted-foreground">
              Choose the language you prefer to use.
            </div>
          </div>
          <div className="grid grid-cols-3 rounded-md border border-border bg-secondary p-1 text-xs font-medium">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`rounded py-1.5 transition-colors ${
                  language === l.code
                    ? 'bg-card font-semibold text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {l.short}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notification toggles */}
      <div className="divide-y divide-border rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between gap-3 p-4">
          <div>
            <div className="text-xs font-semibold text-foreground">Report update notifications</div>
            <div className="text-xs text-muted-foreground">
              Get updates about your submitted reports.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={notifyUpdates}
            onClick={() => setNotifyUpdates((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              notifyUpdates ? 'bg-primary' : 'bg-secondary border border-border'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                notifyUpdates ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 p-4">
          <div>
            <div className="text-xs font-semibold text-foreground">Nearby community digest</div>
            <div className="text-xs text-muted-foreground">
              Get a digest of nearby community activity.
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={notifyDigest}
            onClick={() => setNotifyDigest((v) => !v)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
              notifyDigest ? 'bg-primary' : 'bg-secondary border border-border'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                notifyDigest ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Privacy & Quick Portal Links */}
      <div className="divide-y divide-border rounded-lg border border-border bg-card text-xs font-medium">
        <button
          type="button"
          onClick={() => setShowPrivacy((v) => !v)}
          className="flex w-full items-center justify-between p-4 text-left hover:bg-secondary/40"
        >
          <span>Privacy &amp; data</span>
          <ChevronRight className={`h-4 w-4 text-muted-foreground transition-transform ${showPrivacy ? 'rotate-90' : ''}`} />
        </button>
        {showPrivacy && (
          <div className="bg-secondary/30 px-4 py-3 text-xs text-muted-foreground leading-relaxed">
            Photographs are validated and analyzed in memory only; EXIF metadata is stripped and raw
            images are never persisted to Firestore or disk. NagrikAI is an independent community
            platform, not an official government portal.
          </div>
        )}
        <Link
          to="/transparency"
          className="flex items-center justify-between p-4 hover:bg-secondary/40"
        >
          <span>Public transparency dashboard</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
        <Link
          to="/admin"
          className="flex items-center justify-between p-4 hover:bg-secondary/40"
        >
          <span>Administrator Field Desk</span>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </Link>
      </div>
    </div>
  );
}
