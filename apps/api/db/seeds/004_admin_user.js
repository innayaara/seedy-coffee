import bcrypt from 'bcryptjs';

/**
 * Membuat/memperbarui akun admin dari environment variable.
 * Tidak ada kredensial bawaan: jika SEED_ADMIN_* kosong, langkah ini dilewati.
 */
export async function seed(knex) {
  const { SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD } = process.env;

  if (!SEED_ADMIN_NAME || !SEED_ADMIN_EMAIL || !SEED_ADMIN_PASSWORD) {
    console.log(
      '[seed] SEED_ADMIN_* belum diisi, akun admin dilewati (bisa pakai `npm run user:create`).',
    );
    return;
  }
  if (SEED_ADMIN_PASSWORD.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD minimal 8 karakter.');
  }

  const passwordHash = await bcrypt.hash(SEED_ADMIN_PASSWORD, 12);
  await knex('users')
    .insert({
      name: SEED_ADMIN_NAME,
      email: SEED_ADMIN_EMAIL.toLowerCase(),
      password_hash: passwordHash,
      role: 'admin',
    })
    .onConflict('email')
    .merge(['name', 'password_hash', 'role']);
  console.log(`[seed] akun admin ${SEED_ADMIN_EMAIL.toLowerCase()} siap.`);
}
