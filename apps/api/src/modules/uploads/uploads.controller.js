import { UPLOAD_URL_PREFIX } from '../../middlewares/upload.js';
import { AppError } from '../../utils/AppError.js';
import { created } from '../../utils/response.js';

export const uploadImage = (req, res) => {
  if (!req.file) throw AppError.badRequest('File gambar wajib dikirim pada field "image"');
  return created(res, { url: `${UPLOAD_URL_PREFIX}/${req.file.filename}` });
};
