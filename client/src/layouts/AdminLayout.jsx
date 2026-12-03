import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  FileText,
  Map as MapIcon,
  BarChart3,
  MapPin,
  Building2,
  CheckCircle2,
  Users,
  UserCheck,
  Settings,
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const NAV_ITEMS = [
  { to: '/admin', end: true, label: 'Overview', icon: LayoutGrid },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
  { to: '/admin/map', label: 'City map', icon: MapIcon },
  { to: '/admin/insights', label: 'Insights', icon: BarChart3 },
  { to: '/admin/neighborhoods', label: 'Neighborhoods', icon: MapPin },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/verification', label: 'Verification', icon: CheckCircle2 },
  { to: '/admin/community', label: 'Community', icon: Users },
  { to: '/admin/team', label: 'Team', icon: UserCheck },
];

const BREADCRUMBS = {
  '/admin': 'Overview',
  '/admin/reports': 'Reports',
  '/admin/map': 'City map',
  '/admin/insights': 'Insights',
  '/admin/neighborhoods': 'Neighborhoods',
  '/admin/departments': 'Departments',
  '/admin/sla': 'SLA Monitor',
  '/admin/verification': 'Verification',
  '/admin/community': 'Community',
  '/admin/team': 'Team',
  '/admin/settings': 'Settings',
  '/admin/categories': 'Incident categories',
  '/admin/export': 'Data Export',
  '/admin/inbox': 'Operations Inbox',
  '/admin/transparency': 'Public transparency',
};

export function AdminLayout() {
  const { language, setLanguage, adminUser, logoutAdmin } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const currentCrumb =
    BREADCRUMBS[location.pathname] ||
    (location.pathname.startsWith('/admin/reports/') ? 'Report Detail' : 'Overview');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/admin/reports?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-background text-foreground shadow-xs'
        : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground'
    }`;

  const SidebarBody = () => (
    <div className="flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground px-3 py-5">
      <div>
        <div className="px-3 pb-6">
          <div className="text-xs font-semibold tracking-wide text-sidebar-foreground/60">
            Pune Field Desk
          </div>
          <div className="mt-0.5 text-sm font-bold text-sidebar-foreground">NagrikAI Admin</div>
        </div>

        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-primary' : 'text-sidebar-foreground/65'
                      }`}
                    />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-sidebar-border pt-4">
        <NavLink to="/admin/settings" onClick={() => setMobileOpen(false)} className={navLinkClass}>
          {({ isActive }) => (
            <>
              <Settings
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-primary' : 'text-sidebar-foreground/65'
                }`}
              />
              <span>Settings</span>
            </>
          )}
        </NavLink>

        <Link
          to="/"
          className="flex items-center gap-3 rounded-md px-3 py-2 text-xs font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Citizen Portal</span>
        </Link>
      </div>
    </div>
  );

  const initials = (adminUser?.name || 'A. Shah')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block lg:w-60 lg:shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarBody />
        </div>
      </aside>

      {/* Mobile drawer sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 shadow-xl">
            <SidebarBody />
          </div>
          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <button
            type="button"
            aria-label="Close"
            onClick={() => setMobileOpen(false)}
            className="absolute left-52 top-4 rounded-md p-1 text-sidebar-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Main content area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar matching Flowstep */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border bg-background/95 backdrop-blur-xs px-4 py-3 lg:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md border border-border bg-card p-1.5 text-foreground lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Pune</span>
              <span className="text-muted-foreground">&gt;</span>
              <span className="font-semibold text-foreground">{currentCrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <form onSubmit={handleSearch} className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search workspace"
                className="h-9 w-56 rounded-md border border-border bg-card pl-8 pr-12 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
              />
              <kbd className="pointer-events-none absolute right-2 top-2 rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                ⌘K
              </kbd>
            </form>

            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'mr' : language === 'mr' ? 'hi' : 'en')}
              className="hidden sm:inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-foreground hover:bg-secondary"
              title="Switch UI language"
            >
              <span>English / मराठी</span>
            </button>

            <Link
              to="/admin/inbox"
              className="relative rounded-md p-1.5 text-foreground hover:bg-secondary"
              aria-label="Operations Inbox"
              title="Operations Inbox"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-primary" />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground hover:bg-secondary"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-xs bg-secondary font-mono text-[10px] font-semibold">
                  {initials}
                </span>
                <span className="hidden sm:inline">{adminUser?.name || 'A. Shah'}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-10 z-50 w-52 rounded-lg border border-border bg-popover p-1 shadow-md text-xs">
                  <div className="border-b border-border px-3 py-2">
                    <div className="font-semibold text-foreground">{adminUser?.name || 'A. Shah'}</div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {adminUser?.email || 'Workspace admin'}
                    </div>
                  </div>
                  <Link
                    to="/verify"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded px-3 py-2 text-foreground hover:bg-secondary"
                  >
                    Switch to Field Verify
                  </Link>
                  <Link
                    to="/admin/sla"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded px-3 py-2 text-foreground hover:bg-secondary"
                  >
                    SLA Monitor
                  </Link>
                  <Link
                    to="/admin/categories"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded px-3 py-2 text-foreground hover:bg-secondary"
                  >
                    Incident Categories
                  </Link>
                  <Link
                    to="/admin/export"
                    onClick={() => setUserMenuOpen(false)}
                    className="block rounded px-3 py-2 text-foreground hover:bg-secondary"
                  >
                    Data Export
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setUserMenuOpen(false);
                      logoutAdmin();
                    }}
                    className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-destructive hover:bg-secondary"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-7">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
