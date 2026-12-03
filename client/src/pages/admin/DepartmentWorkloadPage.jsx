import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { listReports } from '../../services/api.js';
import { StackedSlaChart } from '../../components/ui/Charts.jsx';
import { getCategoryMeta } from '../../utils/puneData.js';

const TEAMS = [
  { team: 'Roads & Works', lead: 'Ananya Rao', crew: 6, trend: '+8%' },
  { team: 'Sanitation', lead: 'Devika Joshi', crew: 4, trend: '-3%' },
  { team: 'Electrical', lead: 'S. Patil', crew: 3, trend: '-6%' },
  { team: 'Water Supply', lead: 'N. Salvi', crew: 2, trend: '+4%' },
  { team: 'Parks & Trees', lead: 'M. Jagtap', crew: 2, trend: 'Steady' },
];

export function DepartmentWorkloadPage() {
  const [reports, setReports] = useState([]);
  const [rebalanced, setRebalanced] = useState(false);

  useEffect(() => {
    listReports({ limit: 100 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {});
  }, []);

  const rows = TEAMS.map((t) => {
    const teamReps = reports.filter(
      (r) => (r.assignedTeam || getCategoryMeta(r.category).team) === t.team
    );
    const open = teamReps.filter((r) => r.status !== 'RESOLVED').length;
    const overdue = teamReps.filter((r) => r.severity === 'HIGH' && r.status !== 'RESOLVED').length;
    const within = Math.max(0, open - overdue);
    return {
      ...t,
      open,
      overdue,
      within,
      outside: overdue,
      withinPct: open ? Math.round((within / open) * 100) : 92,
    };
  });

  const dueSoonCount = reports.filter((r) => r.severity === 'HIGH' && r.status !== 'RESOLVED').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Teams on the ground</h1>
        <Link
          to="/admin/sla"
          className="rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
        >
          Open SLA Monitor
        </Link>
      </div>

      <div className="rounded-lg border border-border bg-card p-5 space-y-2">
        <h2 className="text-sm font-bold text-foreground">Workload by team</h2>
        <StackedSlaChart rows={rows} />
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-secondary/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Open</th>
              <th className="px-4 py-3 font-medium">Within SLA</th>
              <th className="px-4 py-3 font-medium">High priority</th>
              <th className="px-4 py-3 font-medium">Lead · crew · trend</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.team} className="hover:bg-secondary/30">
                <td className="px-4 py-3 font-semibold text-foreground">{r.team}</td>
                <td className="px-4 py-3 font-mono">{r.open}</td>
                <td className="px-4 py-3 font-mono">{r.withinPct}%</td>
                <td className="px-4 py-3 font-mono">{r.overdue}</td>
                <td className="px-4 py-3 text-muted-foreground">
                  {r.lead} · {r.crew} · {r.trend}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link to="/admin/reports" className="font-semibold text-primary hover:underline">
                    Reports
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-border bg-secondary/70 p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-medium text-foreground">
          <AlertTriangle className="h-4 w-4 text-primary" />
          <span>
            {dueSoonCount} high-priority reports require attention across active teams
          </span>
        </div>
        <button
          type="button"
          onClick={() => setRebalanced(true)}
          className="w-full rounded-md bg-primary px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
        >
          {rebalanced ? 'Assignment suggestions queued' : 'Rebalance assignments'}
        </button>
      </div>
    </div>
  );
}
