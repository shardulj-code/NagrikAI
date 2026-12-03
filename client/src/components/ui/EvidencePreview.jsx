import React from 'react';
import { ShieldCheck, Camera, Construction, Trash2, Lightbulb, Droplets, Footprints, Trees } from 'lucide-react';
import { getCategoryMeta } from '../../utils/puneData.js';

const CATEGORY_ICONS = {
  ROADS: Construction,
  WASTE: Trash2,
  LIGHTING: Lightbulb,
  WATER: Droplets,
  FOOTPATH: Footprints,
  PUBLIC_SPACE: Trees,
  OTHER: Camera,
};

export function EvidencePreview({ previewUrl, category, title, compact = false, note }) {
  if (previewUrl) {
    return (
      <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
        <img
          src={previewUrl}
          alt={title || 'Uploaded civic issue photograph'}
          className={`w-full object-cover ${compact ? 'h-16 w-16 rounded-lg' : 'h-48 sm:h-56'}`}
        />
      </div>
    );
  }

  const meta = getCategoryMeta(category);
  const Icon = CATEGORY_ICONS[category] || Camera;

  if (compact) {
    return (
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/80 text-foreground/75">
        <Icon className="h-5 w-5" />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-border bg-gradient-to-br from-secondary/80 to-muted p-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-sm font-medium text-foreground">{meta.label} evidence record</div>
      <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <ShieldCheck className="h-3.5 w-3.5 text-chart-1" />
        <span>{note || 'Photo processed in memory only — not stored permanently for citizen privacy.'}</span>
      </div>
    </div>
  );
}
