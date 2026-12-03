import { readMenuSeed } from '../helpers/menuSeedFile.js';

/** Membuat kategori dari data/processed/menu_seed.csv. Tidak ada data bawaan. */
export async function seed(knex) {
  const rows = readMenuSeed();
  if (rows.length === 0) {
    console.log('[seed] menu_seed.csv kosong/belum ada, kategori dilewati.');
    return;
  }

  const names = [...new Set(rows.map((r) => r.category))];
  await knex('categories')
    .insert(names.map((name, index) => ({ name, sort_order: index })))
    .onConflict('name')
    .ignore();
  console.log(`[seed] ${names.length} kategori diproses.`);
}
