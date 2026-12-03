import { ERROR_CODES } from '../config/constants.js';

/** Error yang aman ditampilkan ke klien. Error lain dianggap bug (500). */
export class AppError extends Error {
  /**
   * @param {number} statusCode HTTP status
   * @param {string} code kode dari ERROR_CODES
   * @param {string} message pesan untuk pengguna (Bahasa Indonesia)
   * @param {Array<{field?: string, message: string}>} [details]
   */
  constructor(statusCode, code, message, details = []) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(400, ERROR_CODES.VALIDATION_ERROR, message, details);
  }
  static unauthorized(message = 'Silakan login terlebih dahulu') {
    return new AppError(401, ERROR_CODES.UNAUTHORIZED, message);
  }
  static forbidden(message = 'Kamu tidak punya akses ke fitur ini') {
    return new AppError(403, ERROR_CODES.FORBIDDEN, message);
  }
  static notFound(message = 'Data tidak ditemukan') {
    return new AppError(404, ERROR_CODES.NOT_FOUND, message);
  }
  static conflict(code, message, details) {
    return new AppError(409, code, message, details);
  }
  static notImplemented(feature = 'Fitur ini') {
    return new AppError(501, ERROR_CODES.NOT_IMPLEMENTED, `${feature} belum diimplementasi`);
  }
}
