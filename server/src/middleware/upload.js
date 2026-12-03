import multer from 'multer';
import sharp from 'sharp';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(['jpeg', 'png', 'webp']);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: 1,
  },
});

export const uploadSingleImage = upload.single('image');

/**
 * Validates actual binary image content via Sharp, strips EXIF/GPS metadata,
 * and returns an in-memory sanitized buffer without persisting anything to disk.
 */
export async function sanitizeUploadedImage(req, res, next) {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: 'An issue photograph (JPEG, PNG, or WebP) is required.' });
    }

    const meta = await sharp(req.file.buffer).metadata();
    if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
      return res.status(400).json({
        error: 'Unsupported image content. Only valid JPEG, PNG, or WebP files are accepted.',
      });
    }

    const pipeline = sharp(req.file.buffer)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true });

    let outputBuffer;
    let mimeType;
    if (meta.format === 'png') {
      outputBuffer = await pipeline.png({ compressionLevel: 8 }).toBuffer();
      mimeType = 'image/png';
    } else if (meta.format === 'webp') {
      outputBuffer = await pipeline.webp({ quality: 85 }).toBuffer();
      mimeType = 'image/webp';
    } else {
      outputBuffer = await pipeline.jpeg({ quality: 85 }).toBuffer();
      mimeType = 'image/jpeg';
    }

    req.sanitizedImage = {
      buffer: outputBuffer,
      mimeType,
      width: meta.width,
      height: meta.height,
    };

    return next();
  } catch {
    return res.status(400).json({
      error: 'Invalid or corrupted image file. Please upload a clear JPEG, PNG, or WebP photograph.',
    });
  }
}
