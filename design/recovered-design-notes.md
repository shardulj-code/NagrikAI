# NagrikAI — Recovered Flowstep Design Notes

**Source URL:** https://app.flowstep.ai/file?activeFileId=6767078c-a8f9-4554-9c6a-4844fc0f2725
**Preview URL:** https://app.flowstep.ai/prototype?activeFileId=6767078c-a8f9-4554-9c6a-4844fc0f2725
**Recovered At:** 2026-12-02

---

## 1. Retrieval Summary & Limitations

- **Access State:** Opened directly in Flowstep view-only guest mode (no login wall). Top bar Export/Share controls are disabled in guest mode, and Flowstep does not expose a Code/JSX inspect panel to guest viewers.
- **MCP Availability:** No Flowstep MCP server/tools are connected in this environment.
- **What Was Recovered:**
  1. Complete `1920x1080` visual screenshots of **all 25 screens** from Flowstep Preview mode, saved in `design/references/01-city-brief.png` through `25-field-verification.png`.
  2. Complete Tailwind CSS v4 `@theme` / `:root` / `[data-appearance="dark"]` design token sheet (`oklch` color palette, radii, spacing, typography stacks) and Google Fonts `<link>` extracted from the Preview `iframe[srcdoc]`.
  3. Exact copy, labels, navigation structure, chart types, badge styles, table columns, and interaction flows visible across all 25 screens.
- **What Remains Inaccessible:**
  - Original Flowstep JSX component source code (`#proto-<uuid>` inside the sandboxed `origin="null"` preview iframe cannot be read cross-origin; `Export` is disabled in guest mode).
  - Raw standalone image/SVG asset exports (recreated with Lucide React icons, real Leaflet/interactive Pune maps, Recharts/SVG charts matching Flowstep geometry, and real civic sample/uploaded photos).

---

## 2. Exact Design Tokens (Recovered from Flowstep `srcdoc`)

### Google Fonts
- `Inter` (sans primary)
- `Source Serif 4` (serif)
- `Geist Mono` (monospace for IDs like `#PN-2481` and keyboard hints `⌘K`)
- `Noto Sans Devanagari` (Marathi & Hindi script rendering)

### Light Mode (`:root, [data-appearance="light"]`)
- `--background`: `oklch(0.953 0.018 88)` — Warm parchment cream
- `--foreground`: `oklch(0.235 0.009 250)` — Deep charcoal ink
- `--card`: `oklch(0.985 0.006 88)` — Soft off-white cream card
- `--card-foreground`: `oklch(0.235 0.009 250)`
- `--popover`: `oklch(0.985 0.006 88)`
- `--popover-foreground`: `oklch(0.235 0.009 250)`
- `--primary`: `oklch(0.665 0.166 36)` — Terracotta / civic burnt orange
- `--primary-foreground`: `oklch(0.235 0.009 250)` (and crisp white/ink where contrast demands on buttons — note Flowstep renders dark ink or crisp text depending on surface; verify contrast!)
- `--secondary`: `oklch(0.920 0.018 85)` — Warm sand surface
- `--secondary-foreground`: `oklch(0.275 0.010 250)`
- `--muted`: `oklch(0.920 0.018 85)`
- `--muted-foreground`: `oklch(0.475 0.012 85)` — Warm stone gray
- `--accent`: `oklch(0.920 0.018 85)`
- `--accent-foreground`: `oklch(0.275 0.010 250)`
- `--destructive`: `oklch(0.570 0.190 28)` — Crimson alert
- `--border`: `oklch(0.870 0.018 85)`
- `--input`: `oklch(0.870 0.018 85)`
- `--ring`: `oklch(0.665 0.166 36)`
- `--chart-1`: `oklch(0.520 0.090 190)` — Civic teal (resolved / within SLA)
- `--chart-2`: `oklch(0.720 0.145 82)` — Warm ochre / amber (medium / outside SLA / engagement)
- `--chart-3`: `oklch(0.570 0.190 28)` — Terracotta red (opened / high severity)
- `--chart-4`: `oklch(0.540 0.125 250)` — Slate blue
- `--chart-5`: `oklch(0.580 0.135 315)` — Plum
- `--sidebar`: `oklch(0.235 0.009 250)` — Charcoal slate sidebar
- `--sidebar-foreground`: `oklch(0.953 0.018 88)`
- `--sidebar-primary`: `oklch(0.665 0.166 36)`
- `--sidebar-accent`: `oklch(0.300 0.010 250)`
- `--sidebar-border`: `oklch(0.390 0.010 250)`
- `--radius`: `0.25rem` (`4px` base; `radius-xl` = `6px`, `radius-2xl` = `8px`)

---

## 3. Complete 25-Screen Inventory

### Desktop Field Desk / Admin Workspace (16 Screens)
1. **City Brief** (`01-city-brief.png`) — Overview dashboard: 4 KPI cards, 7-day Field journal line chart, Ward activity map, Needs a closer look table.
2. **Report Queue** (`02-report-queue.png`) — Filterable & paginated civic report table with status tabs, ward/category/status/date dropdowns, Export & Assign actions.
3. **Report Detail** (`03-report-detail.png`) — Individual report inspection (`#PN-2481`), photo gallery, AI & citizen description, location map, metadata card, internal notes, status actions.
4. **City Map** (`04-city-map.png`) — Full-bleed street-level interactive map with category filter pills, date pickers, heatmap toggle, ward pins, popup card, map legend.
5. **Ward Insights** (`05-ward-insights.png`) — Analytics: 4 KPI cards, Reports vs resolutions trend chart, Open issues by category horizontal bars, Ward ranking table.
6. **Preferences** (`06-preferences.png`) — Workspace name, default ward, notification toggles, English / मराठी / हिन्दी language selector, Discard / Save preferences.
7. **Incident Categories** (`07-incident-categories.png`) — Issue index table with monthly counts, default teams, severity guides, active status, `+ Add category`.
8. **SLA Monitor** (`08-sla-monitor.png`) — Overdue/Due today/Within target/Median close KPIs, severity distribution strip, escalation rules, at-risk reports table.
9. **Data Export** (`09-data-export.png`) — Custom snapshot builder (date range, wards, categories, status, CSV/XLSX/PDF format, live matching count, Generate export).
10. **Operations Inbox** (`10-operations-inbox.png`) — Shift alerts (`All`, `Unread`, `Assigned to me`), Today/Yesterday timeline, `Mark all read`, `Open report` links.
11. **Public Transparency** (`11-public-transparency.png`) — Public citizen-facing stats (`Reports logged`, `Resolved`, `Within target`), monthly bar chart, ward status table, `Copy public link`.
12. **Neighborhoods** (`12-neighborhoods.png`) — Ward metrics table (`Open`, `Resolved`, `Response`, `Trend`) + right-side ward map & notable issues panel.
13. **Department Workload** (`13-department-workload.png`) — Horizontal stacked SLA bar chart (`Within SLA` vs `Outside SLA`), 5-department capacity table, overdue alert & rebalance CTA.
14. **Verification Desk** (`14-verification-desk.png`) — Community verification queue with Before/After photo evidence, `Verify resolution` / `Request another photo`, guidance, audit trail.
15. **Community Pulse** (`15-community-pulse.png`) — Resident feedback & confirmations: 4 engagement KPIs, chronological feed, `Most discussed this week`, 7-day engagement bar chart.
16. **Team Access** (`16-team-access.png`) — Role counts, searchable team directory, invite teammate, access principles.

### Citizen Mobile-First Experience (8 Screens)
17. **Report Tracking** (`17-report-tracking.png`) — Citizen tracking view (`#PN-2481`), photo, 4-step timeline, status banner, Follow updates toggle, neighbor confirmation button.
18. **Mobile City Map** (`18-mobile-city-map.png`) — Street search, filter pill, map legend, interactive pins, selected report card, collapsible Nearby sheet.
19. **Mobile Notifications** (`19-mobile-notifications.png`) — Grouped Today/Earlier resident updates with status badges and `View report` links.
20. **Profile & Language** (`20-profile-language.png`) — Resident summary, neighborhood, English / मराठी / हिन्दी selector, notification toggles, privacy & safety links.
21. **Home Feed** (`21-home-feed.png`) — Personalized citizen greeting, nearby summary pill, `Report something` primary CTA, `Near you` report cards, `How the loop works` 1-2-3 steps.
22. **Report Issue** (`22-report-issue.png`) — 3-step AI-assisted reporting flow: Step 1 upload/location/description -> Step 2 Gemini analysis review & edit -> Step 3 multilingual complaint (Marathi/Hindi/English) & submit.
23. **Report Submitted** (`23-report-submitted.png`) — Confirmation screen with `#PN-XXXX` reference ID, 3-step tracker, `Track this report` & `Share with neighbors`.
24. **My Reports** (`24-my-reports.png`) — Personal submitted/saved field notes with `All` / `In progress` / `Resolved` tabs.

### Field Reviewer Tablet Split-Pane Experience (1 Screen)
25. **Field Verification** (`25-field-verification.png`) — Split-pane field verification console with dark nav rail, `Needs a field check` queue, before/after photo slots, map, reviewer note, and resolution verification controls.
