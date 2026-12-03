import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FieldValue, initFirebaseAdmin } from '../config/firebase.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
function getLocalStorePath() {
  return process.env.LOCAL_STORE_PATH || path.resolve(__dirname, '../../.local-dev-store.json');
}

const TEAM_BY_CATEGORY = {
  ROADS: 'Roads & Works',
  WASTE: 'Sanitation',
  WATER: 'Water Supply',
  LIGHTING: 'Electrical',
  FOOTPATH: 'Footpaths',
  PUBLIC_SPACE: 'Parks & Trees',
  OTHER: 'General Desk',
};

const SEED_REPORTS = [
  {
    reportId: '#PN-2481',
    title: 'Pothole at FC Road',
    city: 'Pune',
    ward: 'Ward 12',
    locality: 'FC Road, Shivaji Nagar, Pune',
    coordinates: { lat: 18.5284, lng: 73.8414 },
    category: 'ROADS',
    severity: 'HIGH',
    aiDescription: 'Deep road surface crater along carriageway edge posing hazard to two-wheelers.',
    citizenDescription: 'Deep pothole near the bus stop; cyclists are swerving into traffic.',
    complaintText:
      'Subject: Request for urgent repair of pothole on FC Road, Shivaji Nagar, Pune\n\nRespected Civic Team, a deep pothole near the FC Road bus stop is forcing cyclists and two-wheelers to swerve into moving traffic. Kindly inspect and resurface the damaged stretch.',
    language: 'en',
    status: 'IN_REVIEW',
    assignedTeam: 'Roads & Works',
    supporters: 4,
    updateCount: 3,
    latestNote: 'The team is checking the location.',
    isDemo: true,
    createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
  {
    reportId: '#PN-2479',
    title: 'Streetlight out',
    city: 'Pune',
    ward: 'Ward 14',
    locality: 'Paud Road, Kothrud, Pune',
    coordinates: { lat: 18.5074, lng: 73.8077 },
    category: 'LIGHTING',
    severity: 'MEDIUM',
    aiDescription: 'Unlit streetlamp pole creating dark pedestrian crossing zone.',
    citizenDescription: 'Corner streetlight near the school gate has been out for three evenings.',
    complaintText:
      'Subject: Repair of non-functional streetlight on Paud Road, Kothrud\n\nThe corner streetlight near the pedestrian crossing has remained unlit for three days, reducing visibility after dusk.',
    language: 'en',
    status: 'ASSIGNED',
    assignedTeam: 'Electrical',
    supporters: 3,
    updateCount: 2,
    latestNote: 'Assigned to Electrical crew for evening inspection.',
    isDemo: true,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    reportId: '#PN-2474',
    title: 'Overflowing waste bin',
    city: 'Pune',
    ward: 'Ward 5',
    locality: 'MG Road, Camp, Pune',
    coordinates: { lat: 18.5146, lng: 73.8797 },
    category: 'WASTE',
    severity: 'LOW',
    aiDescription: 'Full roadside waste container with spillover onto adjacent walkway.',
    citizenDescription: 'Community bin near the market corner is overflowing since morning.',
    complaintText:
      'Subject: Request for waste clearance near MG Road, Camp\n\nThe roadside bin at the market corner is full and requires scheduled pickup.',
    language: 'en',
    status: 'NEW',
    assignedTeam: 'Sanitation',
    supporters: 2,
    updateCount: 1,
    latestNote: 'Report received and queued for Sanitation review.',
    isDemo: true,
    createdAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  },
  {
    reportId: '#PN-2472',
    title: 'Damaged footpath tiles',
    city: 'Pune',
    ward: 'Ward 9',
    locality: 'ITI Road, Aundh, Pune',
    coordinates: { lat: 18.558, lng: 73.8075 },
    category: 'FOOTPATH',
    severity: 'MEDIUM',
    aiDescription: 'Dislodged concrete paving blocks creating uneven pedestrian surface.',
    citizenDescription: 'Loose footpath tiles outside the clinic pose a tripping risk for seniors.',
    complaintText:
      'Subject: Footpath tile repair requested on ITI Road, Aundh\n\nSeveral paving blocks on the pedestrian walkway have come loose and need re-leveling.',
    language: 'en',
    status: 'RESOLVED',
    assignedTeam: 'Footpaths',
    supporters: 5,
    updateCount: 4,
    latestNote: 'Paving tiles reset and verified by field reviewer.',
    isDemo: true,
    createdAt: new Date(Date.now() - 28 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
  {
    reportId: '#PN-2468',
    title: 'Water pipeline leak',
    city: 'Pune',
    ward: 'Ward 8',
    locality: 'Baner Road, Baner, Pune',
    coordinates: { lat: 18.559, lng: 73.7868 },
    category: 'WATER',
    severity: 'HIGH',
    aiDescription: 'Continuous clean water seepage pooling along roadside curb.',
    citizenDescription: 'Steady water leak from roadside valve junction wasting water since morning.',
    complaintText:
      'Subject: Urgent water leak near Baner Road junction\n\nClean water is leaking continuously from a roadside valve chamber and pooling along the road.',
    language: 'en',
    status: 'NEW',
    assignedTeam: 'Water Supply',
    supporters: 6,
    updateCount: 1,
    latestNote: 'Flagged high priority for Water Supply inspection.',
    isDemo: true,
    createdAt: new Date(Date.now() - 9 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
  },
];

const SEED_UPDATES = {
  '#PN-2481': [
    {
      id: 'upd-1',
      reportId: '#PN-2481',
      status: 'NEW',
      message: 'Received',
      actor: 'NagrikAI Intake',
      createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
    {
      id: 'upd-2',
      reportId: '#PN-2481',
      status: 'IN_REVIEW',
      message: 'Reviewed and assigned to Roads & Works',
      actor: 'A. Shah',
      createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    },
  ],
};

async function readLocalStore() {
  const storePath = getLocalStorePath();
  try {
    const raw = await fs.readFile(storePath, 'utf8');
    return JSON.parse(raw);
  } catch {
    const initial = { reports: SEED_REPORTS, updates: SEED_UPDATES };
    await fs.writeFile(storePath, JSON.stringify(initial, null, 2));
    return initial;
  }
}

async function writeLocalStore(data) {
  await fs.writeFile(getLocalStorePath(), JSON.stringify(data, null, 2));
}

function getStorageBackend() {
  const { db, ready } = initFirebaseAdmin();
  if (ready && db) return { mode: 'firestore', db };
  if (env.allowLocalDevStore) return { mode: 'local', db: null };
  const err = new Error('Cloud Firestore is not configured in production.');
  err.statusCode = 503;
  throw err;
}

function serializeFirestoreDoc(doc) {
  const data = doc.data();
  const toIso = (v) => (v && typeof v.toDate === 'function' ? v.toDate().toISOString() : v);
  return {
    ...data,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

function generateReportId() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `#PN-${num}`;
}

export async function createReportRecord(payload) {
  const backend = getStorageBackend();
  const reportId = generateReportId();
  const assignedTeam = TEAM_BY_CATEGORY[payload.category] || 'General Desk';
  const nowIso = new Date().toISOString();

  if (backend.mode === 'firestore') {
    const docId = reportId.replace('#', '');
    const record = {
      ...payload,
      reportId,
      status: 'NEW',
      assignedTeam,
      supporters: 1,
      updateCount: 1,
      latestNote: 'Report received and queued for review.',
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };
    await backend.db.collection('reports').doc(docId).set(record);
    await backend.db.collection('reportUpdates').add({
      reportId,
      status: 'NEW',
      message: 'Received',
      actor: 'Citizen Submission',
      createdAt: FieldValue.serverTimestamp(),
    });
    return { ...record, createdAt: nowIso, updatedAt: nowIso };
  }

  const store = await readLocalStore();
  const record = {
    ...payload,
    reportId,
    status: 'NEW',
    assignedTeam,
    supporters: 1,
    updateCount: 1,
    latestNote: 'Report received and queued for review.',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  store.reports.unshift(record);
  store.updates[reportId] = [
    {
      id: `upd-${Date.now()}`,
      reportId,
      status: 'NEW',
      message: 'Received',
      actor: 'Citizen Submission',
      createdAt: nowIso,
    },
  ];
  await writeLocalStore(store);
  return record;
}

export async function listReportRecords({ status, category, q, limit = 50 } = {}) {
  const backend = getStorageBackend();
  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);

  let rows = [];
  if (backend.mode === 'firestore') {
    const fetchLimit = status || category ? Math.max(safeLimit * 4, 200) : safeLimit;
    const snap = await backend.db
      .collection('reports')
      .orderBy('createdAt', 'desc')
      .limit(fetchLimit)
      .get();
    rows = snap.docs.map(serializeFirestoreDoc);
    if (status) rows = rows.filter((r) => r.status === status);
    if (category) rows = rows.filter((r) => r.category === category);
    rows = rows.slice(0, safeLimit);
  } else {
    const store = await readLocalStore();
    rows = [...store.reports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (status) rows = rows.filter((r) => r.status === status);
    if (category) rows = rows.filter((r) => r.category === category);
    rows = rows.slice(0, safeLimit);
  }

  if (q && q.trim()) {
    const needle = q.trim().toLowerCase();
    rows = rows.filter(
      (r) =>
        r.reportId?.toLowerCase().includes(needle) ||
        r.title?.toLowerCase().includes(needle) ||
        r.locality?.toLowerCase().includes(needle)
    );
  }

  return rows;
}

export async function getReportById(reportId) {
  const backend = getStorageBackend();
  const normalizedId = reportId.startsWith('#') ? reportId : `#${reportId}`;
  const docId = normalizedId.replace('#', '');

  if (backend.mode === 'firestore') {
    const doc = await backend.db.collection('reports').doc(docId).get();
    if (!doc.exists) return null;
    const updatesSnap = await backend.db
      .collection('reportUpdates')
      .where('reportId', '==', normalizedId)
      .get();
    const updates = updatesSnap.docs
      .map((d) => ({ id: d.id, ...serializeFirestoreDoc(d) }))
      .sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    return {
      report: serializeFirestoreDoc(doc),
      updates,
    };
  }

  const store = await readLocalStore();
  const report = store.reports.find((r) => r.reportId === normalizedId);
  if (!report) return null;
  const updates = store.updates[normalizedId] || [
    {
      id: 'upd-init',
      reportId: normalizedId,
      status: report.status,
      message: 'Received',
      actor: 'Citizen Submission',
      createdAt: report.createdAt,
    },
  ];
  return { report, updates };
}

export async function confirmReportRecord(reportId, note = '') {
  const backend = getStorageBackend();
  const normalizedId = reportId.startsWith('#') ? reportId : `#${reportId}`;
  const docId = normalizedId.replace('#', '');
  const nowIso = new Date().toISOString();

  if (backend.mode === 'firestore') {
    const ref = backend.db.collection('reports').doc(docId);
    const doc = await ref.get();
    if (!doc.exists) return null;
    await ref.update({
      supporters: FieldValue.increment(1),
      updatedAt: FieldValue.serverTimestamp(),
    });
    if (note) {
      await backend.db.collection('reportUpdates').add({
        reportId: normalizedId,
        status: doc.data().status,
        message: note,
        actor: 'Neighbor Confirmation',
        createdAt: FieldValue.serverTimestamp(),
      });
    }
    return getReportById(normalizedId);
  }

  const store = await readLocalStore();
  const idx = store.reports.findIndex((r) => r.reportId === normalizedId);
  if (idx === -1) return null;
  store.reports[idx].supporters = (store.reports[idx].supporters || 1) + 1;
  store.reports[idx].updatedAt = nowIso;
  if (!store.updates[normalizedId]) store.updates[normalizedId] = [];
  store.updates[normalizedId].push({
    id: `upd-${Date.now()}`,
    reportId: normalizedId,
    status: store.reports[idx].status,
    message: note || 'Neighbor confirmed issue is still active',
    actor: 'Neighbor Confirmation',
    createdAt: nowIso,
  });
  await writeLocalStore(store);
  return { report: store.reports[idx], updates: store.updates[normalizedId] };
}

export async function updateReportByAdmin(reportId, patch, admin) {
  const backend = getStorageBackend();
  const normalizedId = reportId.startsWith('#') ? reportId : `#${reportId}`;
  const docId = normalizedId.replace('#', '');
  const nowIso = new Date().toISOString();

  if (backend.mode === 'firestore') {
    const ref = backend.db.collection('reports').doc(docId);
    const doc = await ref.get();
    if (!doc.exists) return null;

    const existing = doc.data();
    const previousStatus = existing.status || 'NEW';
    const newStatus = patch.status || previousStatus;

    const updatesToApply = {
      updatedAt: FieldValue.serverTimestamp(),
      updateCount: FieldValue.increment(1),
    };
    if (patch.status) updatesToApply.status = patch.status;
    if (patch.assignedTeam) updatesToApply.assignedTeam = patch.assignedTeam;
    if (patch.note) updatesToApply.latestNote = patch.note;

    await ref.update(updatesToApply);
    await backend.db.collection('reportUpdates').add({
      reportId: normalizedId,
      previousStatus,
      newStatus,
      status: newStatus,
      assignedTeam: patch.assignedTeam || existing.assignedTeam || null,
      message: patch.note || `Updated status from ${previousStatus} to ${newStatus}`,
      actor: admin?.name || admin?.email || 'Admin',
      adminUid: admin?.uid || null,
      adminEmail: admin?.email || null,
      createdAt: FieldValue.serverTimestamp(),
    });
    return getReportById(normalizedId);
  }

  const store = await readLocalStore();
  const idx = store.reports.findIndex((r) => r.reportId === normalizedId);
  if (idx === -1) return null;

  const previousStatus = store.reports[idx].status || 'NEW';
  const newStatus = patch.status || previousStatus;

  if (patch.status) store.reports[idx].status = patch.status;
  if (patch.assignedTeam) store.reports[idx].assignedTeam = patch.assignedTeam;
  if (patch.note) store.reports[idx].latestNote = patch.note;
  store.reports[idx].updateCount = (store.reports[idx].updateCount || 1) + 1;
  store.reports[idx].updatedAt = nowIso;

  if (!store.updates[normalizedId]) store.updates[normalizedId] = [];
  store.updates[normalizedId].push({
    id: `upd-${Date.now()}`,
    reportId: normalizedId,
    previousStatus,
    newStatus,
    status: newStatus,
    assignedTeam: store.reports[idx].assignedTeam || null,
    message: patch.note || `Status updated from ${previousStatus} to ${newStatus}`,
    actor: admin?.name || admin?.email || 'Admin',
    adminUid: admin?.uid || null,
    adminEmail: admin?.email || null,
    createdAt: nowIso,
  });

  await writeLocalStore(store);
  return { report: store.reports[idx], updates: store.updates[normalizedId] };
}

export async function getAggregatedStats() {
  const reports = await listReportRecords({ limit: 100 });
  const totalReports = reports.length;
  const resolvedTotal = reports.filter((r) => r.status === 'RESOLVED' || r.status === 'VERIFIED').length;
  const openReports = totalReports - resolvedTotal;
  const pendingReports = reports.filter((r) => r.status === 'NEW' || r.status === 'IN_REVIEW').length;
  const highSeverity = reports.filter((r) => r.severity === 'HIGH' && r.status !== 'RESOLVED').length;
  const resolutionRate = totalReports ? Math.round((resolvedTotal / totalReports) * 100) : 0;

  const bySeverity = {
    HIGH: reports.filter((r) => r.severity === 'HIGH').length,
    MEDIUM: reports.filter((r) => r.severity === 'MEDIUM').length,
    LOW: reports.filter((r) => r.severity === 'LOW').length,
  };

  const catLabels = {
    ROADS: 'Roads',
    WASTE: 'Waste',
    LIGHTING: 'Lighting',
    WATER: 'Water',
    FOOTPATH: 'Footpath',
    PUBLIC_SPACE: 'Public space',
    OTHER: 'Other',
  };

  const catCounts = {};
  reports.forEach((r) => {
    catCounts[r.category] = (catCounts[r.category] || 0) + 1;
  });

  const byCategory = ['ROADS', 'WASTE', 'LIGHTING', 'WATER'].map((key) => ({
    label: catLabels[key],
    count: catCounts[key] || 0,
  }));

  const allCategoryCounts = Object.keys(catLabels).map((key) => ({
    category: key,
    label: catLabels[key],
    count: catCounts[key] || 0,
  }));

  const wardNames = ['Shivaji Nagar', 'Kothrud', 'Camp', 'Baner', 'Aundh'];
  const wardBreakdown = wardNames.map((wName) => {
    const subset = reports.filter((r) => r.locality?.toLowerCase().includes(wName.toLowerCase()));
    const open = subset.filter((r) => r.status !== 'RESOLVED' && r.status !== 'VERIFIED').length;
    const res = subset.filter((r) => r.status === 'RESOLVED' || r.status === 'VERIFIED').length;
    return {
      ward: wName,
      total: subset.length,
      open,
      resolvedRate: subset.length ? Math.round((res / subset.length) * 100) : 0,
    };
  });

  // Compute median resolution time in days for resolved/verified reports
  const resolvedDurationsDays = reports
    .filter((r) => (r.status === 'RESOLVED' || r.status === 'VERIFIED') && r.createdAt && r.updatedAt)
    .map((r) => Math.max(0.1, (new Date(r.updatedAt) - new Date(r.createdAt)) / (86400 * 1000)))
    .sort((a, b) => a - b);
  const medianResolutionDays = resolvedDurationsDays.length
    ? Number(resolvedDurationsDays[Math.floor(resolvedDurationsDays.length / 2)].toFixed(1))
    : 0;

  // Build 7-day journal series strictly from real report timestamps
  const journal = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400 * 1000);
    const dayStr = d.toISOString().slice(0, 10);
    const openedDay = reports.filter((r) => String(r.createdAt || '').slice(0, 10) === dayStr).length;
    const resolvedDay = reports.filter(
      (r) =>
        (r.status === 'RESOLVED' || r.status === 'VERIFIED') &&
        String(r.updatedAt || '').slice(0, 10) === dayStr
    ).length;
    return {
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      opened: openedDay,
      resolved: resolvedDay,
    };
  });

  // Build 5-month resolved series strictly from real report timestamps
  const monthlyResolved = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (4 - i));
    const ym = d.toISOString().slice(0, 7);
    const count = reports.filter(
      (r) =>
        (r.status === 'RESOLVED' || r.status === 'VERIFIED') &&
        String(r.updatedAt || r.createdAt || '').slice(0, 7) === ym
    ).length;
    return {
      label: d.toLocaleDateString('en-IN', { month: 'short' }),
      value: count,
    };
  });

  return {
    totalReports,
    openReports,
    pendingReports,
    resolvedTotal,
    resolvedToday: resolvedTotal,
    highSeverity,
    resolutionRate,
    medianResolutionDays,
    bySeverity,
    byCategory,
    allCategoryCounts,
    wardBreakdown,
    journal,
    monthlyResolved,
  };
}
