import Joi from 'joi';

export const categoryBody = Joi.object({
  name: Joi.string().trim().min(1).max(60).required(),
  sortOrder: Joi.number().integer().min(0).max(32767).default(0),
  isActive: Joi.boolean().default(true),
});
