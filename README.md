# NagrikAI — *The city speaks. We listen.*

NagrikAI is a multilingual (**Marathi, Hindi, English**), Gemini-powered civic issue reporting and community intelligence platform initially tailored for **Pune, Maharashtra, India** and built faithfully from the 25-screen Flowstep design.

> **Disclaimer:** NagrikAI is an independent community intelligence platform and is **not** an official government or municipal portal.

---

## Architecture

- **Frontend (`client/`):** React 19 + Vite 6 + Tailwind CSS v4 (Flowstep `oklch` design tokens), React Router, Axios, Lucide React, Leaflet maps, Firebase Web Auth (admin Google Sign-In).
- **Backend (`server/`):** Node.js + Express, `@google/genai`, `firebase-admin` (Cloud Firestore Native mode + Firebase ID Token verification), `zod`, `multer` (in-memory), `sharp` (content validation & EXIF metadata stripping), `helmet`, `express-rate-limit`.
- **Privacy Guarantee:** Citizen photographs are processed strictly in memory for Gemini vision analysis; EXIF/GPS metadata is stripped and **no image binary is stored in Firestore or on disk**.
- **Zero Supabase:** All persistence and authentication use Firebase (`firebase-admin` + Firestore + Firebase Auth).

---

## Local Development

1. Copy `.env.example` to `.env` and set `GEMINI_API_KEY` (and optional Firebase variables).
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Run backend and frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   - Citizen Portal: `http://localhost:5173/`
   - Public Transparency: `http://localhost:5173/transparency`
   - Field Verification: `http://localhost:5173/verify`
   - Pune Field Desk (Admin): `http://localhost:5173/admin`

4. Run tests and production build:
   ```bash
   npm test
   npm run build
   npm start
   ```

---

## Cloud Run Deployment (`asia-south1`)

Ensure `GEMINI_API_KEY` is stored in Google Cloud Secret Manager and the Cloud Run service account has Firestore & Secret Manager access (`roles/datastore.user`, `roles/secretmanager.secretAccessor`).

```bash
gcloud run deploy nagrikai \
  --source . \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 3 \
  --set-env-vars NODE_ENV=production,GEMINI_MODEL=gemini-3.5-flash-lite,FIREBASE_PROJECT_ID=YOUR_PROJECT_ID,ADMIN_ALLOWLIST_EMAILS=admin@example.com \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest
```
