import multer from 'multer';
import { ERROR_CODES } from '../config/constants.js';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';
import { AppError } from '../utils/AppError.js';

function send(res, statusCode, code, message, details = []) {
  return res.status(statusCode).json({
    success: false,
    error: { code, message, ...(details.length ? { details } : {}) },
  });
}

/** Satu-satunya tempat yang membentuk respons error. Harus dipasang paling akhir. */
export function errorHandler(err, req, res, _next) {
  if (err instanceof AppError) {
    return send(res, err.statusCode, err.code, err.message, err.details);
  }

  // Body JSON rusak
  if (err.type === 'entity.parse.failed') {
    return send(res, 400, ERROR_CODES.VALIDATION_ERROR, 'Format JSON tidak valid');
  }
  if (err.type === 'entity.too.large') {
    return send(res, 413, ERROR_CODES.VALIDATION_ERROR, 'Data yang dikirim terlalu besar');
  }

  // Error upload (ukuran/jumlah file)
  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Ukuran gambar maksimal ${env.UPLOAD_MAX_MB} MB`
        : 'Upload gambar tidak valid';
    return send(res, 400, ERROR_CODES.VALIDATION_ERROR, message);
  }

  // Bug / error tak terduga: catat detailnya, jangan bocorkan ke klien
  (req.log ?? logger).error({ err }, 'Unhandled error');
  return send(res, 500, ERROR_CODES.INTERNAL_ERROR, 'Terjadi kesalahan pada server');
}
