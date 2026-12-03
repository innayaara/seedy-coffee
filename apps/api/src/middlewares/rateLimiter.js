import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { ERROR_CODES } from '../config/constants.js';
import { AppError } from '../utils/AppError.js';

function createLimiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: () => env.isTest,
    handler: (_req, _res, next) => next(new AppError(429, ERROR_CODES.RATE_LIMITED, message)),
  });
}

export const loginLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.',
});

export const orderLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 10,
  message: 'Terlalu banyak pesanan dalam waktu singkat. Coba lagi sebentar.',
});

export const chatLimiter = createLimiter({
  windowMs: 60 * 1000,
  limit: 20,
  message: 'Terlalu banyak pertanyaan. Tunggu sebentar lalu coba lagi.',
});
