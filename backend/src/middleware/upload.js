import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { AppError } from '../utils/errors.js';

const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads', 'products');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp'].includes(ext) ? ext : '.png';
    cb(null, `rv-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`);
  },
});

export const productImageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      return cb(new AppError(400, 'Only JPEG, PNG, and WebP images are allowed.', 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
});
