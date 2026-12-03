import { AppError } from '../utils/AppError.js';

// Pesan validasi Joi dalam Bahasa Indonesia. {#label} = nama field.
const MESSAGES = {
  'any.required': '{#label} wajib diisi',
  'any.only': '{#label} tidak termasuk nilai yang diizinkan',
  'any.invalid': '{#label} tidak valid',
  'string.base': '{#label} harus berupa teks',
  'string.empty': '{#label} tidak boleh kosong',
  'string.min': '{#label} minimal {#limit} karakter',
  'string.max': '{#label} maksimal {#limit} karakter',
  'string.email': '{#label} harus berupa email yang valid',
  'string.uri': '{#label} harus berupa URL yang valid',
  'string.pattern.base': '{#label} formatnya tidak valid',
  'string.isoDate': '{#label} harus berformat tanggal ISO (YYYY-MM-DD)',
  'number.base': '{#label} harus berupa angka',
  'number.integer': '{#label} harus berupa bilangan bulat',
  'number.min': '{#label} minimal {#limit}',
  'number.max': '{#label} maksimal {#limit}',
  'number.positive': '{#label} harus lebih dari 0',
  'boolean.base': '{#label} harus bernilai true atau false',
  'array.base': '{#label} harus berupa daftar',
  'array.min': '{#label} minimal berisi {#limit} item',
  'array.max': '{#label} maksimal berisi {#limit} item',
  'object.base': '{#label} harus berupa objek',
};

const OPTIONS = {
  abortEarly: false,
  stripUnknown: true,
  convert: true,
  errors: { wrap: { label: false } }, // tanpa tanda kutip di sekitar nama field
  messages: MESSAGES,
};

/**
 * Memvalidasi req.body / req.params / req.query dengan skema Joi.
 * Hasil bersih disimpan di `req.validated` ({ body, params, query }),
 * karena `req.query` bersifat read-only di Express 5.
 *
 *   router.post('/', validate({ body: createSchema }), controller.create)
 */
export function validate(schemas) {
  return (req, _res, next) => {
    const validated = {};
    const details = [];

    for (const part of ['params', 'query', 'body']) {
      const schema = schemas[part];
      if (!schema) continue;

      const { value, error } = schema.validate(req[part] ?? {}, OPTIONS);
      if (error) {
        details.push(
          ...error.details.map((d) => ({ field: d.path.join('.') || part, message: d.message })),
        );
      } else {
        validated[part] = value;
      }
    }

    if (details.length > 0) {
      return next(AppError.badRequest('Data yang dikirim tidak valid', details));
    }

    req.validated = validated;
    return next();
  };
}
