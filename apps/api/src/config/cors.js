import { env } from './env.js';

export const corsOptions = {
  origin: env.corsOrigins,
  credentials: true, // izinkan cookie JWT
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
};
