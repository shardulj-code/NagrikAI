import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Download, Search, UserPlus } from 'lucide-react';
import { listReports } from '../../services/api.js';
import {
  CATEGORIES,
  PUNE_WARDS,
  STATUSES,
  formatRelativeTime,
  getCategoryMeta,
} from '../../utils/puneData.js';
import { SeverityBadge, StatusBadge } from '../../components/ui/Badges.jsx';

export function ReportQueuePage() {
  const [searchParams] = useSearchParams();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [tab, setTab] = useState('ALL');
  const [wardFilter, setWardFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  useEffect(() => {
    setLoading(true);
    listReports({ limit: 100 })
      .then((res) => setReports(res.reports || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = reports.filter((r) => {
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      r.reportId?.toLowerCase().includes(q) ||
      r.title?.toLowerCase().includes(q) ||
      r.locality?.toLowerCase().includes(q);
    const matchTab =
      tab === 'ALL'
        ? true
        : tab === 'UNASSIGNED'
        ? r.status === 'NEW'
        : tab === 'HIGH'
        ? r.severity === 'HIGH'
        : r.status !== 'RESOLVED';
    const matchWard =
      wardFilter === 'ALL' ||
      r.locality?.toLowerCase().includes(wardFilter.toLowerCase()) ||
      r.ward === wardFilter;
    const matchCat = categoryFilter === 'ALL' || r.category === categoryFilter;
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter;
    return matchQuery && matchTab && matchWard && matchCat && matchStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const unassignedCount = reports.filter((r) => r.status === 'NEW').length;
  const highCount = reports.filter((r) => r.severity === 'HIGH').length;
  const openCount = reports.filter((r) => r.status !== 'RESOLVED').length;

  return (
    <div className="space-y-5">
      {/* Header matching 02-report-queue.png */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Reports</h1>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {openCount} open · sorted by latest activity
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/admin/export"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary/90 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export</span>
          </Link>
          <Link
            to="/admin/departments"
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Assign reports</span>
          </Link>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search reports"
          className="w-full rounded-md border border-border bg-card py-2 pl-9 pr-3 text-xs text-foreground"
        />
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap rounded-md border border-border bg-secondary p-1 text-xs">
        {[
          { key: 'ALL', label: `All ${reports.length}` },
          { key: 'UNASSIGNED', label: `Unassigned ${unassignedCount}` },
          { key: 'HIGH', label: `High severity ${highCount}` },
          { key: 'DUE', label: `Active ${openCount}` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setPage(1);
            }}
            className={`rounded px-3 py-1 font-medium transition-colors ${
              tab === t.key ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Filter dropdowns */}
      <div className="flex flex-wrap gap-2.5 text-xs">
        <select
          value={wardFilter}
          onChange={(e) => {
            setWardFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-foreground"
        >
          <option value="ALL">All wards</option>
          {PUNE_WARDS.map((w) => (
            <option key={w.id} value={w.name}>
              {w.code} · {w.name}
            </option>
          ))}
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-foreground"
        >
          <option value="ALL">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-foreground"
        >
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <Link
          to="/admin/categories"
          className="ml-auto rounded-md border border-border bg-card px-3 py-1.5 font-medium text-foreground hover:bg-secondary"
        >
          Manage categories
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-secondary/40 text-muted-foreground">
            <tr>
              <th className="whitespace-nowrap px-3 py-3 font-medium">ID</th>
              <th className="px-3 py-3 font-medium">Report</th>
              <th className="px-3 py-3 font-medium">Neighborhood</th>
              <th className="hidden md:table-cell whitespace-nowrap px-3 py-3 font-medium">Received</th>
              <th className="hidden lg:table-cell whitespace-nowrap px-3 py-3 font-medium">Assigned team</th>
              <th className="whitespace-nowrap px-3 py-3 font-medium">Priority</th>
              <th className="whitespace-nowrap px-3 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                  Loading reports...
                </td>
              </tr>
            ) : pageItems.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                  No reports match these filters.
                </td>
              </tr>
            ) : (
              pageItems.map((rep) => (
                <tr key={rep.reportId} className="hover:bg-secondary/30">
                  <td className="whitespace-nowrap px-3 py-3 font-mono text-muted-foreground">
                    <Link to={`/admin/reports/${encodeURIComponent(rep.reportId)}`} className="hover:text-primary">
                      {rep.reportId}
                    </Link>
                  </td>
                  <td className="px-3 py-3 font-semibold text-foreground">
                    <Link to={`/admin/reports/${encodeURIComponent(rep.reportId)}`} className="hover:text-primary">
                      {rep.title}
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-foreground">{rep.locality}</td>
                  <td className="hidden md:table-cell whitespace-nowrap px-3 py-3 text-muted-foreground">
                    {formatRelativeTime(rep.createdAt)}
                  </td>
                  <td className="hidden lg:table-cell whitespace-nowrap px-3 py-3 text-foreground">
                    {rep.assignedTeam || getCategoryMeta(rep.category).team}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <SeverityBadge severity={rep.severity} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <StatusBadge status={rep.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 text-xs text-muted-foreground">
          <span>
            Showing {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} reports
          </span>
          <div className="flex items-center gap-2">
            <span>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border border-border bg-secondary px-2.5 py-1 font-medium text-foreground disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded border border-border bg-card px-2.5 py-1 font-medium text-foreground disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
