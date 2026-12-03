import multer from 'multer';
import { ZodError } from 'zod';

export function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Photograph exceeds the 5 MB size limit.' });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed.',
      details: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }

  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500
      ? err.publicMessage || 'Internal server error.'
      : err.message || 'Request error.';

  if (status >= 500) {
    console.error('[NagrikAI Server Error]', err.message);
  }

  return res.status(status).json({ error: message });
}
