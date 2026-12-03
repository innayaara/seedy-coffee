import 'dotenv/config';
import path from 'node:path';
import Joi from 'joi';

const PLACEHOLDER_PREFIX = 'ganti_dengan';

const schema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3000),
  LOG_LEVEL: Joi.string()
    .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
    .default('info'),
  CORS_ORIGIN: Joi.string().default('http://localhost:5173'),
  TRUST_PROXY: Joi.number().integer().min(0).default(0),
  APP_TIMEZONE: Joi.string().default('Asia/Makassar'),

  DB_HOST: Joi.string().default('127.0.0.1'),
  DB_PORT: Joi.number().port().default(3306),
  DB_USER: Joi.string().default('root'),
  DB_PASSWORD: Joi.string().allow('').default(''),
  DB_NAME: Joi.string().default('seedy_coffee'),

  JWT_SECRET: Joi.string().min(32).required(),
  JWT_EXPIRES_HOURS: Joi.number().integer().min(1).max(168).default(8),
  COOKIE_NAME: Joi.string().default('access_token'),

  UPLOAD_DIR: Joi.string().default('./uploads'),
  UPLOAD_MAX_MB: Joi.number().min(0.1).max(20).default(2),

  AI_SERVICE_URL: Joi.string().uri().default('http://127.0.0.1:8000'),
  AI_INTERNAL_KEY: Joi.string().min(8).required(),
  AI_TIMEOUT_MS: Joi.number().integer().min(1000).default(15000),
  AI_MOCK: Joi.boolean().truthy('true', '1').falsy('false', '0').default(true),
}).unknown(true); // variabel lain (SEED_*, dll.) dibiarkan

const { value, error } = schema.validate(process.env, { abortEarly: false });

if (error) {
  const lines = error.details.map((d) => `  - ${d.message}`).join('\n');
  console.error(`\nKonfigurasi environment tidak valid:\n${lines}\n`);
  console.error('Salin .env.example menjadi .env lalu lengkapi nilainya.\n');
  process.exit(1);
}

if (value.NODE_ENV === 'production') {
  const stillPlaceholder = [value.JWT_SECRET, value.AI_INTERNAL_KEY].some((v) =>
    v.startsWith(PLACEHOLDER_PREFIX),
  );
  if (stillPlaceholder) {
    console.error(
      '\nJWT_SECRET dan AI_INTERNAL_KEY wajib diganti dari placeholder di production.\n',
    );
    process.exit(1);
  }
}

export const env = Object.freeze({
  ...value,
  isProduction: value.NODE_ENV === 'production',
  isTest: value.NODE_ENV === 'test',
  corsOrigins: value.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  uploadDir: path.resolve(process.cwd(), value.UPLOAD_DIR),
  uploadMaxBytes: Math.round(value.UPLOAD_MAX_MB * 1024 * 1024),
});
