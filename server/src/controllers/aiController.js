import { analyzeCivicImage, generateFormalComplaint } from '../services/geminiService.js';
import { ComplaintRequestSchema } from '../validators/schemas.js';

export async function analyzeImageController(req, res, next) {
  try {
    const language = ['en', 'mr', 'hi'].includes(req.body?.language) ? req.body.language : 'en';
    const analysis = await analyzeCivicImage({
      buffer: req.sanitizedImage.buffer,
      mimeType: req.sanitizedImage.mimeType,
      language,
    });
    return res.json({ analysis });
  } catch (err) {
    return next(err);
  }
}

export async function generateComplaintController(req, res, next) {
  try {
    const parsed = ComplaintRequestSchema.parse(req.body);
    const result = await generateFormalComplaint(parsed);
    return res.json(result);
  } catch (err) {
    return next(err);
  }
}
