import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const ALLOWED_TYPES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
]);

fs.mkdirSync(env.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  // Nama file diganti acak: nama asli dari klien tidak pernah dipakai
  filename: (_req, file, cb) =>
    cb(null, `${crypto.randomUUID()}${ALLOWED_TYPES.get(file.mimetype)}`),
});

export const uploadImage = multer({
  storage,
  limits: { fileSize: env.uploadMaxBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      return cb(AppError.badRequest('Format gambar harus JPG, PNG, atau WebP'));
    }
    return cb(null, true);
  },
}).single('image');

export const UPLOAD_URL_PREFIX = '/uploads';
export const resolveUploadPath = (filename) => path.join(env.uploadDir, filename);
