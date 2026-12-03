import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs/promises';

const tempStore = path.join(os.tmpdir(), `nagrikai-test-${Date.now()}.json`);
process.env.LOCAL_STORE_PATH = tempStore;
process.env.ALLOW_LOCAL_DEV_STORE = 'true';
process.env.NODE_ENV = 'test';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');

let server;
let baseUrl;
let createdReportId;

test.before(async () => {
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await fs.rm(tempStore, { force: true });
});

test('GET /api/health returns service status', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.ok, true);
  assert.equal(data.service, 'nagrikai');
});

test('POST /api/ai/analyze rejects missing and spoofed non-image files', async () => {
  const emptyRes = await fetch(`${baseUrl}/api/ai/analyze`, { method: 'POST' });
  assert.equal(emptyRes.status, 400);

  const form = new FormData();
  const fakeImg = new Blob(['not a real jpeg'], { type: 'image/jpeg' });
  form.append('image', fakeImg, 'fake.jpg');
  const spoofRes = await fetch(`${baseUrl}/api/ai/analyze`, { method: 'POST', body: form });
  assert.equal(spoofRes.status, 400);
  const spoofJson = await spoofRes.json();
  assert.match(spoofJson.error, /Unsupported|Invalid/i);
});

test('POST /api/ai/complaint validates request body via Zod', async () => {
  const res = await fetch(`${baseUrl}/api/ai/complaint`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'ROADS', severity: 'HIGH', locality: 'FC Road', description: 'Short', language: 'fr' }),
  });
  assert.equal(res.status, 400);
});

test('Citizen report lifecycle: create, retrieve, confirm, stats', async () => {
  const createRes = await fetch(`${baseUrl}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Test Pothole at Law College Road',
      city: 'Pune',
      ward: 'Ward 11',
      locality: 'Law College Road, Deccan, Pune',
      coordinates: { lat: 18.5167, lng: 73.8294 },
      category: 'ROADS',
      severity: 'HIGH',
      aiDescription: 'Asphalt cavity near turning lane.',
      citizenDescription: 'Deep pothole near bus stop causing slowdowns.',
      complaintText: 'Formal request to repair the pothole on Law College Road, Deccan, Pune.',
      language: 'en',
      isDemo: false,
    }),
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.match(created.report.reportId, /^#PN-\d{4}$/);
  assert.equal(created.report.status, 'NEW');
  createdReportId = created.report.reportId;

  const getRes = await fetch(`${baseUrl}/api/reports/${encodeURIComponent(createdReportId)}`);
  assert.equal(getRes.status, 200);
  const fetched = await getRes.json();
  assert.equal(fetched.report.title, 'Test Pothole at Law College Road');
  assert.ok(Array.isArray(fetched.updates) && fetched.updates.length >= 1);

  const confirmRes = await fetch(
    `${baseUrl}/api/reports/${encodeURIComponent(createdReportId)}/confirm`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) }
  );
  assert.equal(confirmRes.status, 200);
  const confirmed = await confirmRes.json();
  assert.equal(confirmed.report.supporters, 2);

  const statsRes = await fetch(`${baseUrl}/api/stats`);
  assert.equal(statsRes.status, 200);
  const stats = await statsRes.json();
  assert.ok(stats.totalReports >= 6);
  assert.ok(Array.isArray(stats.byCategory));
  assert.ok(Array.isArray(stats.monthlyResolved));
});

test('Admin routes enforce authentication, allowlist, validation, and status history', async () => {
  // Unauthenticated
  const unauthRes = await fetch(`${baseUrl}/api/admin/me`);
  assert.equal(unauthRes.status, 401);

  // Invalid token
  const badTokenRes = await fetch(`${baseUrl}/api/admin/me`, {
    headers: { Authorization: 'Bearer invalid-token' },
  });
  assert.equal(badTokenRes.status, 401);

  // Allowlist rejection
  const prevAllowlist = [...env.adminAllowlistEmails];
  env.adminAllowlistEmails = ['authorized@pune.gov.example'];
  const forbiddenRes = await fetch(`${baseUrl}/api/admin/me`, {
    headers: { Authorization: 'Bearer dev-admin:intruder@example.com' },
  });
  assert.equal(forbiddenRes.status, 403);

  // Valid admin access
  env.adminAllowlistEmails = ['authorized@pune.gov.example'];
  const okMeRes = await fetch(`${baseUrl}/api/admin/me`, {
    headers: { Authorization: 'Bearer dev-admin:authorized@pune.gov.example' },
  });
  assert.equal(okMeRes.status, 200);

  // Invalid status patch
  const badPatchRes = await fetch(
    `${baseUrl}/api/admin/reports/${encodeURIComponent(createdReportId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer dev-admin:authorized@pune.gov.example',
      },
      body: JSON.stringify({ status: 'BOGUS_STATUS' }),
    }
  );
  assert.equal(badPatchRes.status, 400);

  // Valid status patch records previousStatus, newStatus, adminUid
  const patchRes = await fetch(
    `${baseUrl}/api/admin/reports/${encodeURIComponent(createdReportId)}`,
    {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer dev-admin:authorized@pune.gov.example',
      },
      body: JSON.stringify({ status: 'VERIFIED', note: 'Verified on field check' }),
    }
  );
  assert.equal(patchRes.status, 200);
  const updated = await patchRes.json();
  assert.equal(updated.report.status, 'VERIFIED');
  const lastUpdate = updated.updates[updated.updates.length - 1];
  assert.equal(lastUpdate.previousStatus, 'NEW');
  assert.equal(lastUpdate.newStatus, 'VERIFIED');
  assert.equal(lastUpdate.adminUid, 'local-dev-admin');

  env.adminAllowlistEmails = prevAllowlist;
});
