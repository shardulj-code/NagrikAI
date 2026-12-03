import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { uploadSingleImage, sanitizeUploadedImage } from '../middleware/upload.js';
import { requireAdmin } from '../middleware/auth.js';
import {
  analyzeImageController,
  generateComplaintController,
} from '../controllers/aiController.js';
import {
  adminMeController,
  adminUpdateReportController,
  confirmReportController,
  createReportController,
  getReportController,
  getStatsController,
  listReportsController,
} from '../controllers/reportsController.js';
import { initFirebaseAdmin } from '../config/firebase.js';
import { env } from '../config/env.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI requests. Please wait a minute and try again.' },
});

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many write requests. Please slow down.' },
});

router.get('/health', (_req, res) => {
  const { ready } = initFirebaseAdmin();
  res.json({
    ok: true,
    service: 'nagrikai',
    timestamp: new Date().toISOString(),
    firestoreConfigured: ready,
    geminiConfigured: Boolean(env.geminiApiKey),
    geminiModel: env.geminiModel,
  });
});

router.post('/ai/analyze', aiLimiter, uploadSingleImage, sanitizeUploadedImage, analyzeImageController);
router.post('/ai/complaint', aiLimiter, generateComplaintController);

router.post('/reports', writeLimiter, createReportController);
router.get('/reports', listReportsController);
router.get('/reports/:id', getReportController);
router.post('/reports/:id/confirm', writeLimiter, confirmReportController);

router.get('/stats', getStatsController);

router.get('/admin/me', requireAdmin, adminMeController);
router.patch('/admin/reports/:id', requireAdmin, writeLimiter, adminUpdateReportController);

export default router;
