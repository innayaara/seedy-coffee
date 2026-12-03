// Konfigurasi Knex untuk CLI (migrate, seed). Dibaca langsung dari .env,
// sengaja TIDAK memakai src/config/env.js agar migrasi tidak butuh JWT_SECRET dsb.
import 'dotenv/config';

/** @type {import('knex').Knex.Config} */
const config = {
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'seedy_coffee',
    charset: 'utf8mb4',
    // Kolom DATE dikembalikan sebagai string "YYYY-MM-DD" (hindari geser zona waktu)
    dateStrings: ['DATE'],
    // Semua DATETIME/TIMESTAMP dibaca & ditulis sebagai UTC. Frontend memformat ke Asia/Makassar.
    timezone: 'Z',
  },
  pool: {
    min: 0,
    max: 10,
    // Sesi MySQL juga UTC, supaya NOW() dan ON UPDATE CURRENT_TIMESTAMP konsisten di semua mesin
    afterCreate: (connection, done) =>
      connection.query("SET time_zone = '+00:00'", (err) => done(err, connection)),
  },
  acquireConnectionTimeout: 10000,
  migrations: { directory: './db/migrations' },
  seeds: { directory: './db/seeds' },
};

export default config;
