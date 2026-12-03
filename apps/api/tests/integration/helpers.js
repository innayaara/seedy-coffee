// Helper test integrasi (butuh MySQL/MariaDB berjalan). Jika database tidak tersedia,
// suite akan di-skip, bukan gagal.
import '../setup.js';
import bcrypt from 'bcryptjs';
import knex from 'knex';
import mysql from 'mysql2/promise';
import request from 'supertest';
import knexConfig from '../../knexfile.js';
import app from '../../src/app.js';
import { db } from '../../src/config/db.js';

export { app, db, request };

export async function connectTestDb() {
  // Periksa koneksi yang benar-benar dipakai aplikasi, bukan hanya env (config bisa saja
  // terlanjur dimuat sebelum tests/setup.js jika urutan import salah).
  const name = db.client.config.connection.database;
  if (!name.endsWith('_test')) {
    throw new Error(
      `Test integrasi menolak berjalan di database "${name}" (harus berakhiran _test). ` +
        'Pastikan ./helpers.js adalah import PERTAMA di file test.',
    );
  }
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${name}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    await connection.end();

    // Migrasi memakai instance Knex tanpa pemetaan camelCase (tabel internal knex_migrations)
    const migrator = knex({
      ...knexConfig,
      connection: { ...knexConfig.connection, database: name },
    });
    await migrator.migrate.latest();
    await migrator.destroy();
    return true;
  } catch (err) {
    console.warn(
      `[integration] MySQL tidak tersedia (${err.code ?? err.message}); test integrasi di-skip.`,
    );
    return false;
  }
}

export async function resetData() {
  for (const table of [
    'order_items',
    'orders',
    'menus',
    'categories',
    'promotions',
    'business_info',
    'users',
  ]) {
    await db(table).del();
  }
}

export async function createUser({
  role = 'staff',
  email,
  password = 'password-123',
  isActive = true,
} = {}) {
  const userEmail = email ?? `${role}-${Math.random().toString(36).slice(2, 8)}@contoh.test`;
  const [id] = await db('users').insert({
    name: `Pengguna ${role}`,
    email: userEmail,
    passwordHash: await bcrypt.hash(password, 4),
    role,
    isActive,
  });
  return { id, email: userEmail, password };
}

/** Agent supertest yang sudah login (cookie tersimpan). */
export async function loginAs(role) {
  const user = await createUser({ role });
  const agent = request.agent(app);
  await agent
    .post('/api/v1/auth/login')
    .send({ email: user.email, password: user.password })
    .expect(200);
  return { agent, user };
}

export async function createCategory(name = 'Kategori A', extra = {}) {
  const [id] = await db('categories').insert({ name, ...extra });
  return id;
}

export async function createMenu({ categoryId, name = 'Menu A', price = 10000, ...extra }) {
  const [id] = await db('menus').insert({ categoryId, name, price, ...extra });
  return id;
}

export const api = (path) => `/api/v1${path}`;
