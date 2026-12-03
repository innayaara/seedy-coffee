// Menjalankan skenario E2E lengkap secara mandiri dan lintas platform:
//  1. membuat database terpisah `seedy_coffee_e2e` (data dev tidak tersentuh) + migrasi + 2 akun uji
//  2. menyalakan API (AI_MOCK=true) dan build produksi frontend (`vite preview`, termasuk proxy /api)
//  3. menjalankan scenario.mjs di browser headless, lalu mematikan semuanya
//
// Prasyarat: MySQL berjalan (Laragon), `npm run install:all` sudah dijalankan, Chrome/Edge terpasang.
import { spawn, spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apiDir = path.join(root, 'apps', 'api');
const webDir = path.join(root, 'apps', 'web');

const env = {
  ...process.env,
  NODE_ENV: 'development',
  PORT: '3000',
  LOG_LEVEL: 'warn',
  DB_NAME: 'seedy_coffee_e2e',
  JWT_SECRET: 'e2e-secret-e2e-secret-e2e-secret-12345',
  AI_INTERNAL_KEY: 'e2e-internal-key',
  AI_MOCK: 'true',
  SEED_ADMIN_NAME: '',
  SEED_ADMIN_EMAIL: '',
  SEED_ADMIN_PASSWORD: '',
};

const node = process.execPath;
const children = [];

function runSync(label, args, cwd, extraEnv = {}) {
  const result = spawnSync(node, args, { cwd, env: { ...env, ...extraEnv }, stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`${label} gagal (kode ${result.status})`);
}

function start(label, args, cwd) {
  const child = spawn(node, args, { cwd, env, stdio: ['ignore', 'inherit', 'inherit'] });
  child.on('exit', (code) => code && console.error(`[${label}] berhenti dengan kode ${code}`));
  children.push(child);
}

async function waitFor(url, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      /* belum siap */
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timeout menunggu ${url}`);
}

const stopAll = () => children.forEach((c) => c.kill());
process.on('SIGINT', () => {
  stopAll();
  process.exit(130);
});

let exitCode = 1;
try {
  console.log('> Menyiapkan database seedy_coffee_e2e …');
  runSync('create-database', ['scripts/create-database.js'], apiDir);
  const knexCli = path.join(apiDir, 'node_modules', 'knex', 'bin', 'cli.js');
  runSync('rollback', [knexCli, 'migrate:rollback', '--all'], apiDir); // mulai dari keadaan bersih
  runSync('migrate', [knexCli, 'migrate:latest'], apiDir);
  runSync('seed', [knexCli, 'seed:run'], apiDir);
  runSync(
    'admin',
    ['scripts/create-user.js', '--name', 'Admin E2E', '--email', 'admin@e2e.id', '--role', 'admin'],
    apiDir,
    { USER_PASSWORD: 'admin-e2e-12345' },
  );
  runSync(
    'staf',
    ['scripts/create-user.js', '--name', 'Staf E2E', '--email', 'staf@e2e.id', '--role', 'staff'],
    apiDir,
    { USER_PASSWORD: 'staf-e2e-12345' },
  );

  console.log('> Membangun frontend …');
  const viteCli = path.join(webDir, 'node_modules', 'vite', 'bin', 'vite.js');
  const tscCli = path.join(webDir, 'node_modules', 'typescript', 'bin', 'tsc');
  runSync('tsc', [tscCli, '-b'], webDir);
  runSync('vite build', [viteCli, 'build'], webDir);

  console.log('> Menyalakan API dan web …');
  start('api', ['src/server.js'], apiDir);
  start('web', [viteCli, 'preview', '--port', '4173', '--strictPort'], webDir);
  await waitFor('http://localhost:3000/api/v1/health');
  await waitFor('http://localhost:4173/api/v1/health');

  console.log('> Menjalankan skenario …');
  const result = spawnSync(node, [path.join(root, 'e2e', 'scenario.mjs')], {
    cwd: root,
    env,
    stdio: 'inherit',
  });
  exitCode = result.status ?? 1;
} catch (error) {
  console.error(`\nE2E gagal disiapkan: ${error.message}`);
} finally {
  stopAll();
}
process.exit(exitCode);
