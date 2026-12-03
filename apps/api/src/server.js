import app from './app.js';
import { db } from './config/db.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

const server = app.listen(env.PORT, () => {
  logger.info(`API berjalan di http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
  if (env.AI_MOCK) logger.warn('AI_MOCK aktif: chat memakai jawaban tiruan.');
});

async function shutdown(signal) {
  logger.info(`${signal} diterima, menutup server...`);
  server.close(async () => {
    await db.destroy();
    process.exit(0);
  });
  // Paksa keluar jika ada koneksi yang menggantung
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
