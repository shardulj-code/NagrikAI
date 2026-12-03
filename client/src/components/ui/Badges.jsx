import React from 'react';
import { getSeverityLabel, getStatusLabel } from '../../utils/puneData.js';

export function SeverityBadge({ severity }) {
  const val = (severity || 'MEDIUM').toUpperCase();
  const styles = {
    HIGH: 'bg-destructive/10 text-destructive border-destructive/30',
    MEDIUM: 'bg-secondary text-secondary-foreground border-border',
    LOW: 'bg-card text-muted-foreground border-border',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[val] || styles.MEDIUM
      }`}
    >
      {getSeverityLabel(val)}
    </span>
  );
}

export function StatusBadge({ status }) {
  const val = (status || 'NEW').toUpperCase();
  const styles = {
    RESOLVED: 'bg-chart-1/10 text-chart-1 border-chart-1/35',
    VERIFIED: 'bg-chart-1/10 text-chart-1 border-chart-1/35',
    ASSIGNED: 'bg-secondary text-foreground border-border',
    IN_REVIEW: 'bg-secondary text-foreground border-border',
    NEW: 'bg-muted text-muted-foreground border-border',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        styles[val] || styles.NEW
      }`}
    >
      {getStatusLabel(val)}
    </span>
  );
}

export function CategoryIconChip({ category }) {
  const map = {
    ROADS: '🚧',
    WASTE: '🗑️',
    LIGHTING: '💡',
    WATER: '💧',
    FOOTPATH: '🚶',
    PUBLIC_SPACE: '🌳',
    OTHER: '📍',
  };
  return (
    <span
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/70 text-sm"
      aria-hidden="true"
    >
      {map[category] || map.OTHER}
    </span>
  );
}
