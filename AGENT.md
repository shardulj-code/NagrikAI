# AGENT.md — NagrikAI Persistent Project Memory & Handover

> **Purpose:** Single source of truth for any AI agent or engineer continuing work on NagrikAI. Never mark untested features as complete, and **NEVER store API keys, passwords, tokens, or secrets in this file**.

---

## 1. Project Identity & Objective
- **Project:** NagrikAI
- **Tagline:** *The city speaks. We listen.* (Design brand mark: `NagrikAI — YOUR CITY, HEARD` / `Pune Field Desk`)
- **Product:** Multilingual (Marathi, Hindi, English), Gemini-powered civic issue reporting and community intelligence platform.
- **Initial Geography:** Pune, Maharashtra, India (Ward 12 Shivaji Nagar, Ward 14 Kothrud, Ward 5 Camp, Ward 8 Baner, Ward 9 Aundh, Ward 10 FC Road, Ward 11 Deccan, Ward 13 Model Colony), expandable to other Indian cities.
- **Disclaimer:** NagrikAI is NOT an official government application and never claims municipal integration or official complaint registration.

## 2. Flowstep Source URL
- **Editor URL:** `https://app.flowstep.ai/file?activeFileId=6767078c-a8f9-4554-9c6a-4844fc0f2725`
- **Prototype Preview URL:** `https://app.flowstep.ai/prototype?activeFileId=6767078c-a8f9-4554-9c6a-4844fc0f2725`

## 3. Flowstep Retrieval Status
- **Opened Successfully:** Yes, in Flowstep guest view-only mode (no login wall or CAPTCHA).
- **MCP Retrieval:** Not available (no Flowstep MCP server connected in this environment).
- **Screens Accessible:** All **25 screens** rendered at `1920x1080` in Flowstep Preview mode and saved in `design/references/` (`01-city-brief.png` .. `25-field-verification.png`).
- **JSX Recovery:** Not directly accessible (Export disabled in guest mode; preview DOM hydrated inside an `origin="null"` sandboxed iframe).
- **CSS / Design Tokens Recovery:** Recovered in full from `iframe[srcdoc]` (`oklch` light & dark palettes, radii, spacing, font stacks, Google Fonts stylesheet) and documented in `design/recovered-design-notes.md`.

## 4. Complete Recovered Screen Inventory (25 Screens)
1. **City Brief** (`01-city-brief.png`) -> `/admin`
2. **Report Queue** (`02-report-queue.png`) -> `/admin/reports`
3. **Report Detail** (`03-report-detail.png`) -> `/admin/reports/:id`
4. **City Map** (`04-city-map.png`) -> `/admin/map`
5. **Ward Insights** (`05-ward-insights.png`) -> `/admin/insights`
6. **Preferences** (`06-preferences.png`) -> `/admin/settings`
7. **Incident Categories** (`07-incident-categories.png`) -> `/admin/categories`
8. **SLA Monitor** (`08-sla-monitor.png`) -> `/admin/sla`
9. **Data Export** (`09-data-export.png`) -> `/admin/export`
10. **Operations Inbox** (`10-operations-inbox.png`) -> `/admin/inbox`
11. **Public Transparency** (`11-public-transparency.png`) -> `/transparency` & `/admin/transparency`
12. **Neighborhoods** (`12-neighborhoods.png`) -> `/admin/neighborhoods`
13. **Department Workload** (`13-department-workload.png`) -> `/admin/departments`
14. **Verification Desk** (`14-verification-desk.png`) -> `/admin/verification`
15. **Community Pulse** (`15-community-pulse.png`) -> `/admin/community`
16. **Team Access** (`16-team-access.png`) -> `/admin/team`
17. **Report Tracking** (`17-report-tracking.png`) -> `/reports/:id`
18. **Mobile City Map** (`18-mobile-city-map.png`) -> `/map`
19. **Mobile Notifications** (`19-mobile-notifications.png`) -> `/notifications`
20. **Profile & Language** (`20-profile-language.png`) -> `/profile`
21. **Home Feed** (`21-home-feed.png`) -> `/`
22. **Report Issue** (`22-report-issue.png`) -> `/report`
23. **Report Submitted** (`23-report-submitted.png`) -> `/report/submitted/:id`
24. **My Reports** (`24-my-reports.png`) -> `/my-reports`
25. **Field Verification** (`25-field-verification.png`) -> `/verify`

*(Plus `/admin/login` `AdminLoginPage.jsx` for Firebase Google Sign-In.)*

## 5. Final Design Tokens & Typography
- **Fonts:** `Inter` (sans), `Source Serif 4` (serif), `Geist Mono` (mono), `Noto Sans Devanagari` (Marathi/Hindi).
- **Tokens (`client/src/styles/tokens.css` & `client/src/index.css`):** Exact `oklch` light & dark tokens (`--background: oklch(0.953 0.018 88)`, `--card: oklch(0.985 0.006 88)`, `--primary: oklch(0.665 0.166 36)`, `--chart-1: oklch(0.520 0.090 190)`, `--sidebar: oklch(0.235 0.009 250)`, `--radius: 0.25rem`).

## 6. Component Inventory
- **Layouts (`client/src/layouts/`):** `CitizenLayout.jsx`, `AdminLayout.jsx`, `FieldVerifyLayout.jsx`.
- **Reusable UI (`client/src/components/ui/`):** `Badges.jsx` (`SeverityBadge`, `StatusBadge`, `CategoryIconChip`), `EvidencePreview.jsx`, `Charts.jsx` (`FieldJournalChart`, `HorizontalCategoryChart`, `SimpleBarChart`, `StackedSlaChart`), `PuneMap.jsx` (Leaflet interactive map with CARTO Voyager tiles + fallback street grid).
- **Context & Services (`client/src/`):** `AppContext.jsx`, `services/api.js`, `services/firebase.js`, `utils/i18n.js`, `utils/puneData.js`.

## 7. Navigation & User Flows
- **Citizen Flow:** `/` -> `/report` (3-step upload -> Gemini Vision analysis & manual edit -> Marathi/Hindi/English formal complaint & consent) -> `/report/submitted/:id` -> `/reports/:id` (tracking & neighbor confirmation). Bottom nav: `Home`, `Map`, `+ Report`, `My reports`, `Profile`. Public portal: `/transparency`.
- **Admin & Verifier Flow (Protected by `<RequireAdmin>`):** `/admin/login` (Firebase Google Sign-In, plus local dev preview button only when `VITE_FIREBASE_*` is absent and `ALLOW_LOCAL_DEV_STORE=true` in non-production) -> `/admin/*` (all 16 Field Desk screens) & `/verify` (split-pane Field Verification).

## 8. Final Technology Stack
- **Frontend:** React 19, Vite 6, JavaScript, Tailwind CSS v4, React Router 7, Axios, Lucide React, Leaflet, Firebase Web SDK (`firebase`).
- **Backend:** Node.js v24.21.0, Express 4, `@google/genai`, `firebase-admin`, `zod`, `multer`, `sharp`, `express-rate-limit`, `helmet`, `cors`, `dotenv`.
- **Database & Auth:** Firebase Cloud Firestore (Native mode) + Firebase Auth (Google Sign-In, server-side ID token + allowlist/`administrators` collection check). **Zero Supabase.**
- **Deployment Target:** Single Cloud Run service (`asia-south1`), Express serving `client/dist`.

## 9. Application Architecture & Data Flow
- Monorepo: `client/` (Vite SPA) + `server/` (Express REST API under `/api` + static SPA serving in production).
- Uploaded images (`multipart/form-data`, max 5MB) are validated for real JPEG/PNG/WebP content by `sharp` in memory, EXIF/GPS metadata is stripped, passed to `@google/genai`, and **never stored on disk or in Firestore**.
- Approved reports, metadata, complaint text, and status history are persisted in Firestore (`reports`, `reportUpdates`, `administrators`) — or in `server/.local-dev-store.json` ONLY when `NODE_ENV !== 'production'` and `ALLOW_LOCAL_DEV_STORE=true` without Firebase Admin credentials.

## 10. Project Folder Structure
```text
NagrikAI/
├── client/src/{components/ui,context,layouts,pages/{admin,citizen},services,styles,utils}
├── server/{src/{config,controllers,middleware,routes,services,validators},tests/api.test.js}
├── database/{firestore-schema.md,indexes.json}
├── design/{references/,recovered-design-notes.md}
├── .github/workflows/ci-deploy.yml
├── AGENT.md
├── .dockerignore
├── .env.example
├── .gitignore
├── Dockerfile
├── package.json
└── README.md
```

## 11. Features Completed
- **Phases 0–4:** Flowstep recovery (25 PNGs + `oklch` tokens), monorepo setup, all 25 Flowstep screens + `AdminLoginPage` implemented and visually verified.
- **Phase 5:** Express backend, Multer + Sharp in-memory sanitization, Firestore schema (`database/firestore-schema.md`, `database/indexes.json`), local dev JSON store fallback for non-Firebase local dev.
- **Phase 6:** Real `@google/genai` integration (`gemini-3.5-flash-lite`) for structured Zod-validated civic image analysis (`POST /api/ai/analyze`) and Marathi/Hindi/English formal complaint generation (`POST /api/ai/complaint`), frontend deduplication & non-civic photo handling.
- **Phase 7:** Server-side Firebase ID token + `administrators`/allowlist RBAC (`GET /api/admin/me`, `PATCH /api/admin/reports/:id`), status history recording `previousStatus`, `newStatus`, `adminUid`, and timestamp, live `/api/stats` aggregations driving dashboards.
- **Phase 8:** Automated API & security test suite (`server/tests/api.test.js`), production Vite build, `Dockerfile`, `.dockerignore`, `.github/workflows/ci-deploy.yml`, `README.md`, live browser E2E verification, and post-review visual polish (`ReportQueuePage`, `Charts`, `CitizenLayout`, `PuneMap`).

## 12. Features In Progress
- None (local implementation and verification complete; awaiting live GCP/Firebase credentials & Cloud Run deployment authorization).

## 13. Features Pending
- Live Cloud Run deployment (`gcloud run deploy` in `asia-south1`) and live Firebase project credentials (`FIREBASE_PROJECT_ID`, `VITE_FIREBASE_*`, `ADMIN_ALLOWLIST_EMAILS`) — cannot be executed in this environment because `gcloud`, `docker`, and `firebase` CLIs are not installed on the host and no Firebase web credentials are present.

## 14. Files Created & Modified
- Root: `.gitignore`, `.dockerignore`, `.env.example`, `AGENT.md`, `Dockerfile`, `package.json`, `README.md` (`.env` created locally and gitignored)
- CI & DB: `.github/workflows/ci-deploy.yml`, `database/firestore-schema.md`, `database/indexes.json`
- Design: `design/recovered-design-notes.md`, `design/references/01-city-brief.png` .. `25-field-verification.png`
- Client (`client/`): `index.html`, `package.json`, `vite.config.js`, `src/{App.jsx,main.jsx,index.css}`, `src/styles/tokens.css`, `src/context/AppContext.jsx`, `src/services/{api.js,firebase.js}`, `src/utils/{i18n.js,puneData.js}`, `src/layouts/{CitizenLayout.jsx,AdminLayout.jsx,FieldVerifyLayout.jsx}`, `src/components/ui/{Badges.jsx,Charts.jsx,EvidencePreview.jsx,PuneMap.jsx}`, `src/pages/{PublicTransparencyPage.jsx,FieldVerificationPage.jsx}`, `src/pages/citizen/*` (8 screens), `src/pages/admin/*` (16 screens + `AdminLoginPage.jsx`)
- Server (`server/`): `package.json`, `src/{app.js,index.js}`, `src/config/{env.js,firebase.js}`, `src/validators/schemas.js`, `src/middleware/{auth.js,errorHandler.js,upload.js}`, `src/services/{geminiService.js,reportStore.js}`, `src/controllers/{aiController.js,reportsController.js}`, `src/routes/api.js`, `tests/api.test.js`

## 15. API Routes & Contracts
- `GET /api/health` -> `{ ok, service, timestamp, firestoreConfigured, geminiConfigured, geminiModel }`
- `POST /api/ai/analyze` -> `multipart/form-data` (`image`, `language`) -> `{ analysis: { is_civic_issue, category, severity, description, confidence, safety_observations, reason } }`
- `POST /api/ai/complaint` -> `{ category, severity, city, locality, description, safetyObservations, language }` -> `{ subject, complaintText, language }`
- `POST /api/reports` -> `{ title, city, ward, locality, coordinates, category, severity, aiDescription, citizenDescription, complaintText, language, aiConfidence, safetyObservations, isDemo }` -> `201 { report }`
- `GET /api/reports` -> query `status, category, q, limit` -> `{ reports }`
- `GET /api/reports/:id` -> `{ report, updates }`
- `POST /api/reports/:id/confirm` -> `{ report, updates }`
- `GET /api/stats` -> `{ totalReports, openReports, pendingReports, resolvedTotal, resolvedToday, highSeverity, resolutionRate, medianResolutionDays, bySeverity, byCategory, allCategoryCounts, wardBreakdown, journal, monthlyResolved }`
- `GET /api/admin/me` -> Bearer ID token required -> `{ admin }`
- `PATCH /api/admin/reports/:id` -> Bearer ID token required -> `{ status, assignedTeam, note }` -> `{ report, updates }`

## 16. Gemini Model & Configuration
- SDK: `@google/genai` (backend only).
- `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite` (note: `gemini-2.5-flash` returned `404 NOT_FOUND` for this API key).
- Tested live against real Gemini API for non-civic image rejection, synthetic civic image analysis (`ROADS`, `MEDIUM`, `confidence: 0.85`), and complaint generation in `en`, `mr`, and `hi`.

## 17. Firestore Collections & Schemas
- Documented in `database/firestore-schema.md` and `database/indexes.json`: `reports`, `reportUpdates`, `administrators`.

## 18. Environment Variable Names Only
- `PORT`, `NODE_ENV`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `FIREBASE_PROJECT_ID`, `GOOGLE_APPLICATION_CREDENTIALS`, `ADMIN_ALLOWLIST_EMAILS`, `ALLOW_LOCAL_DEV_STORE`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`.

## 19. Local Development Commands
- `npm run install:all`
- `npm run dev:server`
- `npm run dev:client`
- `npm test`
- `npm run build`
- `npm start`

## 20. Testing Commands & Results
- **Backend & Security Unit/API Tests (`npm test --prefix server`):** 5/5 passing (`GET /api/health`, `POST /api/ai/analyze` missing/spoofed file rejection, `POST /api/ai/complaint` Zod validation, Citizen report lifecycle + `/api/stats`, Admin 401/403/400/200 + `previousStatus`/`newStatus`/`adminUid` audit logging).
- **Live Gemini API Verification:** Real calls executed against `gemini-3.5-flash-lite` for blank non-civic PNG (`is_civic_issue: false`), synthetic pothole PNG (`is_civic_issue: true`, `ROADS`), and formal complaints in English, Marathi, and Hindi.
- **Production Build (`npm run build --prefix client`):** Vite build passes cleanly.
- **Browser E2E Verification (`http://localhost:8080`):** Verified `/` -> `/report` -> real Gemini analysis -> Marathi & Hindi tabs -> submission (`#PN-1311`) -> `/reports/:id` -> `/map` (mobile `390x844`) -> `/my-reports` -> `/profile` -> `/transparency` -> `/admin/login` -> `/admin` -> `/admin/reports` -> `/admin/reports/:id` status verification -> `/verify` with 0 console errors and 0 failed requests.
- **Security Scan:** 0 Supabase references, 0 leaked keys in `client/src` or `client/dist`, `.env` and `API key.txt` ignored by Git.

## 21. Deployment Status
- Production `Dockerfile`, `.dockerignore`, and `.github/workflows/ci-deploy.yml` (`asia-south1`, `--min-instances 0`) ready.
- Not yet deployed to Cloud Run (`gcloud` and `docker` CLIs not installed locally; Firebase project Web/Admin credentials not yet populated).

## 22. Known Bugs & Blockers
- Live Cloud Firestore & Firebase Google Sign-In were not executed against a live GCP Firebase project because `FIREBASE_PROJECT_ID`, `GOOGLE_APPLICATION_CREDENTIALS`, and `VITE_FIREBASE_*` are not yet provisioned locally; local dev store & dev-admin preview fallback (`ALLOW_LOCAL_DEV_STORE=true` in non-production) verified instead.
- `gcloud` and `docker` CLIs are not installed on this Windows machine.

## 23. Technical Decisions & Reasons
1. Changed default `GEMINI_MODEL` to `gemini-3.5-flash-lite` after live API testing showed `gemini-2.5-flash` returned `404 NOT_FOUND` ("no longer available to new users") for the supplied key.
2. Enforced `previousStatus`, `newStatus`, `adminUid`, and `adminEmail` in `reportUpdates` for complete administrative auditability.
3. Added a fallback cartographic grid background to `PuneMap.jsx` so maps remain visually readable even if external tile CDNs are blocked/offline, while rendering live CARTO tiles normally online.

## 24. Exact Next Steps for Deployment
1. Provision Firebase Web App (`VITE_FIREBASE_*`) and enable Google Sign-In in Firebase Console, plus Firestore Native mode + deploy `database/indexes.json`.
2. Store `GEMINI_API_KEY` in Google Cloud Secret Manager and run the `gcloud run deploy nagrikai` command in `README.md` targeting `asia-south1`.
3. Verify `/api/health` on the live Cloud Run URL (`firestoreConfigured: true`, `geminiConfigured: true`) and test Google Sign-In on `/admin/login`.
