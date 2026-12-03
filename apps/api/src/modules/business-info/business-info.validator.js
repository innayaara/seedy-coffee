import Joi from 'joi';

const timeOfDay = Joi.string().pattern(/^([01]\d|2[0-3]):[0-5]\d$/); // HH:mm

const operatingHour = Joi.object({
  day: Joi.string().valid('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun').required(),
  isClosed: Joi.boolean().default(false),
  // Jam buka/tutup wajib diisi kecuali hari tersebut libur
  open: Joi.when('isClosed', {
    is: true,
    then: timeOfDay.allow(null),
    otherwise: timeOfDay.required(),
  }),
  close: Joi.when('isClosed', {
    is: true,
    then: timeOfDay.allow(null),
    otherwise: timeOfDay.required(),
  }),
});

export const businessInfoBody = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  description: Joi.string().trim().max(2000).allow('', null),
  address: Joi.string().trim().max(255).allow('', null),
  mapsUrl: Joi.string().trim().uri().max(255).allow('', null),
  // Format internasional tanpa plus, mis. 62xxxxxxxxxx
  whatsappNumber: Joi.string()
    .trim()
    .pattern(/^\d{8,15}$/)
    .allow('', null),
  instagramUrl: Joi.string().trim().uri().max(255).allow('', null),
  operatingHours: Joi.array().items(operatingHour).unique('day').max(7).allow(null),
});
