import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

/** Memverifikasi JWT dari cookie httpOnly. Hasil: req.user = { id, role }. */
export function authenticate(req, _res, next) {
  const token = req.cookies?.[env.COOKIE_NAME];
  if (!token) return next(AppError.unauthorized());

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.user = { id: Number(payload.sub), role: payload.role };
    return next();
  } catch {
    return next(AppError.unauthorized('Sesi berakhir, silakan login kembali'));
  }
}
