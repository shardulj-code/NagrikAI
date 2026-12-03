import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';

const INITIAL_MEMBERS = [
  { name: 'Ananya Rao', role: 'Field reviewer', wards: '12, 14', active: '4 min ago', status: 'Active' },
  { name: 'A. Shah', role: 'Workspace admin', wards: 'All wards', active: '18 min ago', status: 'Active' },
  { name: 'Devika Joshi', role: 'Sanitation lead', wards: '5, 12', active: '1h ago', status: 'Active' },
  { name: 'Rohit Kulkarni', role: 'Community moderator', wards: '8, 9', active: 'yesterday', status: 'Invite pending' },
];

export function TeamAccessPage() {
  const { adminUser } = useApp();
  const [members, setMembers] = useState(INITIAL_MEMBERS);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState('Field reviewer');

  const filtered = members.filter((m) => {
    const q = search.trim().toLowerCase();
    const matchText = !q || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q);
    const matchRole = roleFilter === 'ALL' || m.role === roleFilter;
    return matchText && matchRole;
  });

  const handleInvite = (e) => {
    e.preventDefault();
    if (!inviteName.trim()) return;
    setMembers((prev) => [
      { name: inviteName.trim(), role: inviteRole, wards: '12', active: 'just now', status: 'Invite pending' },
      ...prev,
    ]);
    setInviteName('');
    setShowInvite(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          People who keep the loop moving
        </h1>
        <button
          type="button"
          onClick={() => setShowInvite(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Invite teammate</span>
        </button>
      </div>

      {/* Role counts */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-2xl font-bold text-foreground">12</div>
          <div className="text-xs text-muted-foreground">reviewers</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-2xl font-bold text-foreground">8</div>
          <div className="text-xs text-muted-foreground">department leads</div>
        </div>
        <div className="rounded-lg border border-border bg-card p-5">
          <div className="text-2xl font-bold text-foreground">4</div>
          <div className="text-xs text-muted-foreground">community moderators</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search people"
          className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground"
        />
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-foreground"
        >
          <option value="ALL">All roles</option>
          <option value="Workspace admin">Workspace admin</option>
          <option value="Field reviewer">Field reviewer</option>
          <option value="Sanitation lead">Sanitation lead</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-secondary/50 text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Assigned wards</th>
              <th className="px-4 py-3 font-medium">Last active</th>
              <th className="px-4 py-3 font-medium">Access status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {adminUser && (
              <tr className="bg-secondary/20">
                <td className="px-4 py-3 font-semibold text-foreground">
                  {adminUser.name} (You)
                </td>
                <td className="px-4 py-3">{adminUser.role || 'Workspace admin'}</td>
                <td className="px-4 py-3">All wards</td>
                <td className="px-4 py-3 text-muted-foreground">Active now</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-chart-1/15 px-2.5 py-0.5 text-[11px] font-medium text-chart-1">
                    Verified
                  </span>
                </td>
              </tr>
            )}
            {filtered.map((m) => (
              <tr key={m.name} className="hover:bg-secondary/30">
                <td className="px-4 py-3 font-semibold text-foreground">{m.name}</td>
                <td className="px-4 py-3">{m.role}</td>
                <td className="px-4 py-3">{m.wards}</td>
                <td className="px-4 py-3 text-muted-foreground">{m.active}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-border bg-secondary px-2.5 py-0.5 text-[11px]">
                    {m.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-lg border border-border bg-card p-5 space-y-3 text-xs">
        <h2 className="text-sm font-bold text-foreground">Access principles</h2>
        <div className="border-b border-border pb-3">
          <div className="font-semibold text-foreground">Role scopes</div>
          <div className="text-muted-foreground">
            Access is enforced server-side via Firebase ID token verification and administrator allowlists.
          </div>
        </div>
        <div>
          <div className="font-semibold text-foreground">Audit logging</div>
          <div className="text-muted-foreground">
            Report status changes and verification actions are recorded in Firestore reportUpdates.
          </div>
        </div>
      </div>

      {showInvite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleInvite}
            className="w-full max-w-sm rounded-lg border border-border bg-card p-5 space-y-4 shadow-lg"
          >
            <h2 className="text-base font-bold text-foreground">Invite teammate</h2>
            <div>
              <label className="block text-xs font-medium">Name or email</label>
              <input
                type="text"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium">Role</label>
              <select
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value)}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-xs"
              >
                <option value="Field reviewer">Field reviewer</option>
                <option value="Workspace admin">Workspace admin</option>
                <option value="Community moderator">Community moderator</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowInvite(false)}
                className="rounded-md border border-border px-3 py-1.5 text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white"
              >
                Send invite
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
