import {
  AdminUpdateReportSchema,
  CreateReportSchema,
} from '../validators/schemas.js';
import {
  confirmReportRecord,
  createReportRecord,
  getAggregatedStats,
  getReportById,
  listReportRecords,
  updateReportByAdmin,
} from '../services/reportStore.js';

export async function createReportController(req, res, next) {
  try {
    const parsed = CreateReportSchema.parse(req.body);
    const report = await createReportRecord(parsed);
    return res.status(201).json({ report });
  } catch (err) {
    return next(err);
  }
}

export async function listReportsController(req, res, next) {
  try {
    const { status, category, q, limit } = req.query;
    const reports = await listReportRecords({ status, category, q, limit });
    return res.json({ reports });
  } catch (err) {
    return next(err);
  }
}

export async function getReportController(req, res, next) {
  try {
    const result = await getReportById(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export async function confirmReportController(req, res, next) {
  try {
    const note = typeof req.body?.note === 'string' ? req.body.note.slice(0, 300) : '';
    const result = await confirmReportRecord(req.params.id, note);
    if (!result) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}

export async function getStatsController(_req, res, next) {
  try {
    const stats = await getAggregatedStats();
    return res.json(stats);
  } catch (err) {
    return next(err);
  }
}

export async function adminMeController(req, res) {
  return res.json({ admin: req.admin });
}

export async function adminUpdateReportController(req, res, next) {
  try {
    const patch = AdminUpdateReportSchema.parse(req.body);
    const result = await updateReportByAdmin(req.params.id, patch, req.admin);
    if (!result) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}
