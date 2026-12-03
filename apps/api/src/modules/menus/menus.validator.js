import Joi from 'joi';
import { imageUrlSchema, paginationQuery } from '../../utils/commonValidators.js';

export const listMenusQuery = Joi.object({
  categoryId: Joi.number().integer().positive(),
  search: Joi.string().trim().max(60),
  ...paginationQuery,
});

export const menuBody = Joi.object({
  categoryId: Joi.number().integer().positive().required(),
  name: Joi.string().trim().min(1).max(120).required(),
  description: Joi.string().trim().max(2000).allow('', null),
  price: Joi.number().integer().min(0).max(100_000_000).required(),
  imageUrl: imageUrlSchema,
  isAvailable: Joi.boolean().default(true),
});

export const availabilityBody = Joi.object({
  isAvailable: Joi.boolean().required(),
});
