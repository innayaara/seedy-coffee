import { AppError } from '../utils/AppError.js';

/** Membatasi akses berdasarkan role. Pakai setelah `authenticate`. */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) return next(AppError.unauthorized());
    if (!allowedRoles.includes(req.user.role)) return next(AppError.forbidden());
    return next();
  };
}
