import Joi from 'joi';
import { DEFAULT_LIMIT, MAX_LIMIT } from './pagination.js';

export const idParams = Joi.object({
  id: Joi.number().integer().positive().required(),
});

export const paginationQuery = {
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(MAX_LIMIT).default(DEFAULT_LIMIT),
};

/** Path gambar yang boleh disimpan: hasil upload (/uploads/..), aset situs (/images/..), atau URL http(s). */
export const imageUrlSchema = Joi.string()
  .trim()
  .max(255)
  .pattern(/^(\/(uploads|images)\/[A-Za-z0-9._\-/]+|https?:\/\/\S+)$/)
  .allow('', null)
  .messages({
    'string.pattern.base': '{#label} harus berupa path /uploads/..., /images/..., atau URL http(s)',
  });
