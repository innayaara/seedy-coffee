import Joi from 'joi';

export const loginBody = Joi.object({
  email: Joi.string()
    .trim()
    .lowercase()
    .email({ tlds: { allow: false } })
    .max(120)
    .required(),
  password: Joi.string().min(1).max(200).required(),
});
