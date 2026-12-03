# NagrikAI — Cloud Firestore Schema (Native Mode)

> All Firestore access is performed exclusively through the Express backend via `firebase-admin`. Direct browser-to-Firestore reads/writes are disabled.

## Collections

### 1. `reports`
Document ID: `PN-XXXX` (corresponding to `reportId`: `#PN-XXXX`)

| Field | Type | Description |
|---|---|---|
| `reportId` | `string` | Unique human-readable reference ID (`#PN-2481`) |
| `title` | `string` | Short headline (`Pothole at FC Road`) |
| `city` | `string` | City (`Pune`) |
| `ward` | `string` | Ward label (`Ward 12`) |
| `locality` | `string` | Street / neighborhood (`FC Road, Shivaji Nagar, Pune`) |
| `coordinates` | `map \| null` | `{ lat: number, lng: number }` |
| `category` | `string` | `ROADS \| WASTE \| WATER \| LIGHTING \| FOOTPATH \| PUBLIC_SPACE \| OTHER` |
| `severity` | `string` | `LOW \| MEDIUM \| HIGH` |
| `aiDescription` | `string` | Gemini Vision observation |
| `citizenDescription` | `string` | Citizen-verified description |
| `complaintText` | `string` | Citizen-approved formal complaint text |
| `language` | `string` | `en \| mr \| hi` |
| `aiConfidence` | `number \| null` | Gemini confidence score (`0..1`) |
| `safetyObservations` | `array<string>` | Safety observations noted by Gemini |
| `status` | `string` | `NEW \| IN_REVIEW \| ASSIGNED \| VERIFIED \| RESOLVED` |
| `assignedTeam` | `string` | Responsible operational team label |
| `supporters` | `number` | Neighbor confirmation count |
| `updateCount` | `number` | Number of logged updates |
| `latestNote` | `string` | Most recent status note |
| `isDemo` | `boolean` | `true` for seeded demo records, `false` for citizen submissions |
| `createdAt` | `timestamp` | `FieldValue.serverTimestamp()` |
| `updatedAt` | `timestamp` | `FieldValue.serverTimestamp()` |

---

### 2. `reportUpdates`
Auto-generated document ID. Audit trail of citizen submissions, neighbor confirmations, and administrator status updates.

| Field | Type | Description |
|---|---|---|
| `reportId` | `string` | Parent report ID (`#PN-2481`) |
| `previousStatus` | `string \| null` | Previous report status before admin update |
| `newStatus` | `string \| null` | Updated report status |
| `status` | `string` | Current status at time of update |
| `assignedTeam` | `string \| null` | Team assigned at time of update |
| `message` | `string` | Human-readable status note or log entry |
| `actor` | `string` | Actor display name (`Citizen Submission`, `A. Shah`, etc.) |
| `adminUid` | `string \| null` | Firebase Auth UID of administrator (when admin-initiated) |
| `adminEmail` | `string \| null` | Verified administrator email (when admin-initiated) |
| `createdAt` | `timestamp` | `FieldValue.serverTimestamp()` |

---

### 3. `administrators`
Document ID: Firebase Auth `uid` (or auto-ID queried by `email`).

| Field | Type | Description |
|---|---|---|
| `email` | `string` | Lowercase Google account email |
| `name` | `string` | Display name |
| `role` | `string` | `Workspace admin \| Field reviewer` |
| `active` | `boolean` | Must be `true` to authorize admin routes |
| `createdAt` | `timestamp` | `FieldValue.serverTimestamp()` |
