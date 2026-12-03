import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { LayoutGrid, FileText, Map as MapIcon, ShieldCheck, User, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export function FieldVerifyLayout() {
  const { selectedWard } = useApp();

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-primary text-white shadow-xs'
        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
    }`;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Dark left rail matching 25-field-verification.png */}
      <aside className="w-full md:w-52 md:shrink-0 bg-sidebar text-sidebar-foreground px-3 py-4 md:py-8">
        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          <NavLink to="/admin" end className={navClass}>
            <LayoutGrid className="h-4 w-4 shrink-0" />
            <span>Overview</span>
          </NavLink>
          <NavLink to="/admin/reports" className={navClass}>
            <FileText className="h-4 w-4 shrink-0" />
            <span>Reports</span>
          </NavLink>
          <NavLink to="/map" className={navClass}>
            <MapIcon className="h-4 w-4 shrink-0" />
            <span>Map</span>
          </NavLink>
          <NavLink to="/verify" className={navClass}>
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Verify</span>
          </NavLink>
          <NavLink to="/profile" className={navClass}>
            <User className="h-4 w-4 shrink-0" />
            <span>Profile</span>
          </NavLink>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-6 py-3.5">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-bold text-foreground">Verify</h1>
            <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
              <MapPin className="h-3.5 w-3.5 text-primary" />
              <span>
                {selectedWard.code} · {selectedWard.name}, {selectedWard.city}
              </span>
            </div>
          </div>

          <Link to="/admin" className="flex items-center gap-2.5 text-right">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary font-mono text-xs font-semibold text-foreground">
              AR
            </span>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-foreground">Ananya Rao</div>
              <div className="text-[11px] text-muted-foreground">Field reviewer</div>
            </div>
          </Link>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
