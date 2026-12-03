// Membuat database MySQL (jika belum ada) sesuai DB_NAME di .env.
// Pemakaian: npm run db:create
import 'dotenv/config';
import mysql from 'mysql2/promise';

const dbName = process.env.DB_NAME || 'seedy_coffee';

if (!/^[A-Za-z0-9_]+$/.test(dbName)) {
  console.error('DB_NAME hanya boleh berisi huruf, angka, dan underscore.');
  process.exit(1);
}

const connection = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
});

try {
  await connection.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
  console.log(`Database "${dbName}" siap.`);
} finally {
  await connection.end();
}
