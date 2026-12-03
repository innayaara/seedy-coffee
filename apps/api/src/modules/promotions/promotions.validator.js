import Joi from 'joi';
import { imageUrlSchema } from '../../utils/commonValidators.js';

export const promotionBody = Joi.object({
  title: Joi.string().trim().min(1).max(120).required(),
  description: Joi.string().trim().max(2000).allow('', null),
  bannerUrl: imageUrlSchema,
  startDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required(),
  endDate: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required(),
  isActive: Joi.boolean().default(true),
}).custom((value, helpers) => {
  if (value.endDate < value.startDate) {
    return helpers.error('any.invalid', { message: 'endDate tidak boleh sebelum startDate' });
  }
  return value;
}, 'rentang tanggal promo');
