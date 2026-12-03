import { readMenuSeed } from '../helpers/menuSeedFile.js';

/** Mengisi menu dari data/processed/menu_seed.csv. Aman dijalankan berulang (tidak membuat duplikat). */
export async function seed(knex) {
  const rows = readMenuSeed();
  if (rows.length === 0) {
    console.log('[seed] menu_seed.csv kosong/belum ada, menu dilewati.');
    return;
  }

  const categories = await knex('categories').select('id', 'name');
  const categoryIdByName = new Map(categories.map((c) => [c.name, c.id]));

  let inserted = 0;
  for (const row of rows) {
    const categoryId = categoryIdByName.get(row.category);
    if (!categoryId) continue;

    const exists = await knex('menus')
      .where({ category_id: categoryId, name: row.name })
      .whereNull('deleted_at')
      .first('id');
    if (exists) continue;

    await knex('menus').insert({
      category_id: categoryId,
      name: row.name,
      description: row.description,
      price: row.price,
      image_url: row.imageUrl,
      is_available: row.isAvailable,
    });
    inserted += 1;
  }
  console.log(`[seed] ${inserted} menu baru ditambahkan.`);
}
