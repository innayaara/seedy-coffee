import { db } from '../../config/db.js';
import { AppError } from '../../utils/AppError.js';
import { ERROR_CODES } from '../../config/constants.js';
import { ok } from '../../utils/response.js';

export const health = (_req, res) =>
  ok(res, { status: 'ok', uptimeSeconds: Math.round(process.uptime()) });

/** Pemeriksaan lebih dalam: memastikan koneksi MySQL hidup. */
export const healthDb = async (_req, res) => {
  try {
    await db.raw('select 1');
  } catch {
    throw new AppError(503, ERROR_CODES.INTERNAL_ERROR, 'Database tidak dapat dihubungi');
  }
  return ok(res, { status: 'ok', db: 'up' });
};
