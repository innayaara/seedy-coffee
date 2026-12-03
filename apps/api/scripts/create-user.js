// Membuat akun staf/admin dari terminal.
// Contoh:
//   npm run user:create -- --name "Nama Staf" --email staf@contoh.com --role staff
// Password dibaca dari env USER_PASSWORD, atau diminta lewat prompt (tidak ditampilkan).
import 'dotenv/config';
import readline from 'node:readline';
import { parseArgs } from 'node:util';
import bcrypt from 'bcryptjs';
import knex from 'knex';
import knexConfig from '../knexfile.js';

function promptHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: true,
    });
    rl._writeToOutput = (text) => {
      // Tampilkan pertanyaan, sembunyikan ketikan
      if (text.includes(question)) rl.output.write(text);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
  });
}

const { values } = parseArgs({
  options: {
    name: { type: 'string' },
    email: { type: 'string' },
    role: { type: 'string', default: 'staff' },
  },
});

const name = values.name?.trim();
const email = values.email?.trim().toLowerCase();
const role = values.role;

if (!name || !email || !['admin', 'staff'].includes(role)) {
  console.error(
    'Pemakaian: npm run user:create -- --name "Nama" --email a@b.com --role staff|admin',
  );
  process.exit(1);
}

const password = process.env.USER_PASSWORD || (await promptHidden('Password (min. 8 karakter): '));
if (!password || password.length < 8) {
  console.error('Password minimal 8 karakter.');
  process.exit(1);
}

const db = knex(knexConfig);
try {
  const passwordHash = await bcrypt.hash(password, 12);
  await db('users')
    .insert({ name, email, password_hash: passwordHash, role })
    .onConflict('email')
    .merge(['name', 'password_hash', 'role']);
  console.log(`Akun ${role} "${email}" siap dipakai.`);
} finally {
  await db.destroy();
}
