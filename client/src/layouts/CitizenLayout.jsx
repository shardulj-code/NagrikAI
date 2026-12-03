import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  Home,
  Map as MapIcon,
  Plus,
  ClipboardList,
  User,
  MapPin,
  ChevronDown,
  Bell,
  Shield,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useT } from '../utils/i18n.js';
import { PUNE_WARDS } from '../utils/puneData.js';

export function CitizenLayout() {
  const { language, selectedWard, setSelectedWardId } = useApp();
  const t = useT(language);
  const location = useLocation();
  const [wardMenuOpen, setWardMenuOpen] = useState(false);

  const navItemClass = ({ isActive }) =>
    `flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
      isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
    }`;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Subtle top mode bar on larger screens so judges/users can switch smoothly between Citizen, Transparency, Field Verify & Admin Desk */}
      <div className="border-b border-border bg-card/80 backdrop-blur-xs">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-1.5 text-xs text-muted-foreground">
          <span className="truncate sm:hidden font-medium text-foreground">NagrikAI · Pune</span>
          <span className="hidden sm:inline truncate">
            NagrikAI · Community intelligence platform (not an official municipal portal)
          </span>
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/transparency" className="inline-flex items-center gap-1 hover:text-foreground">
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.publicPortal}</span>
            </Link>
            <Link to="/verify" className="hover:text-foreground hidden md:inline">
              {t.fieldVerify}
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-0.5 font-medium text-foreground hover:bg-secondary"
            >
              <Shield className="h-3 w-3 text-primary" />
              <span>{t.fieldDesk}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main citizen app container — crisp mobile-first column matching Flowstep citizen screens */}
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col bg-background sm:my-4 sm:rounded-xl sm:border sm:border-border sm:shadow-sm">
        {/* Header: NagrikAI / YOUR CITY, HEARD + Ward selector */}
        <header className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
          <Link to="/" className="min-w-0">
            <div className="text-lg font-bold tracking-tight text-foreground leading-tight">
              {t.brand}
            </div>
            <div className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              {t.tagline}
            </div>
          </Link>

          <div className="relative flex items-center gap-2">
            <Link
              to="/notifications"
              className={`flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground hover:bg-secondary ${
                location.pathname === '/notifications' ? 'ring-1 ring-primary' : ''
              }`}
              title="Notifications"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setWardMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-left hover:bg-secondary"
            >
              <MapPin className="h-4 w-4 shrink-0 text-primary" />
              <div className="leading-tight">
                <div className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {selectedWard.code}
                </div>
                <div className="text-xs font-semibold text-foreground">
                  {selectedWard.name}, {selectedWard.city}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>

            {wardMenuOpen && (
              <div className="absolute right-0 top-12 z-50 w-56 rounded-lg border border-border bg-popover p-1 shadow-md">
                {PUNE_WARDS.map((ward) => (
                  <button
                    key={ward.id}
                    type="button"
                    onClick={() => {
                      setSelectedWardId(ward.id);
                      setWardMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs ${
                      ward.id === selectedWard.id
                        ? 'bg-secondary font-semibold text-foreground'
                        : 'text-foreground hover:bg-secondary/60'
                    }`}
                  >
                    <span>
                      {ward.code} · {ward.name}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{ward.city}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </header>

        {/* Scrollable page body */}
        <main className="flex-1 px-5 py-5 pb-32">
          <Outlet />
        </main>

        {/* Bottom 5-tab citizen navigation matching Flowstep Home Feed / Map / + Report / My reports / Profile */}
        <nav
          aria-label="Citizen Navigation"
          className="sticky bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur-xs px-3 py-2 sm:rounded-b-xl"
        >
          <div className="grid grid-cols-5 items-center">
            <NavLink to="/" end className={navItemClass}>
              <Home className="h-5 w-5" />
              <span>{t.navHome}</span>
            </NavLink>

            <NavLink to="/map" className={navItemClass}>
              <MapIcon className="h-5 w-5" />
              <span>{t.navMap}</span>
            </NavLink>

            <div className="flex flex-col items-center -mt-6">
              <Link
                to="/report"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white shadow-md hover:opacity-95 transition-transform active:scale-95"
                aria-label={t.navReport}
              >
                <Plus className="h-6 w-6" />
              </Link>
              <span className="mt-0.5 text-[11px] font-semibold text-foreground">{t.navReport}</span>
            </div>

            <NavLink to="/my-reports" className={navItemClass}>
              <ClipboardList className="h-5 w-5" />
              <span>{t.navMyReports}</span>
            </NavLink>

            <NavLink to="/profile" className={navItemClass}>
              <User className="h-5 w-5" />
              <span>{t.navProfile}</span>
            </NavLink>
          </div>
        </nav>
      </div>
    </div>
  );
}
