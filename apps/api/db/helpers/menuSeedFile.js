import fs from 'node:fs';
import { parse } from 'csv-parse/sync';

// apps/api/db/helpers -> naik 4 level = root monorepo
export const MENU_SEED_FILE = new URL('../../../../data/processed/menu_seed.csv', import.meta.url);

/**
 * Membaca data/processed/menu_seed.csv (disiapkan tim Data Science).
 * Kolom: category, name, description, price, image_url, is_available
 * Mengembalikan [] jika file belum ada atau hanya berisi header.
 */
export function readMenuSeed() {
  if (!fs.existsSync(MENU_SEED_FILE)) return [];

  const rows = parse(fs.readFileSync(MENU_SEED_FILE), {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  });

  return rows.map((row, index) => {
    const price = Number(row.price);
    if (!row.category || !row.name || !Number.isInteger(price) || price < 0) {
      throw new Error(
        `menu_seed.csv baris data ke-${index + 1} tidak valid ` +
          `(wajib: category, name, price berupa bilangan bulat rupiah)`,
      );
    }
    return {
      category: row.category,
      name: row.name,
      description: row.description || null,
      price,
      imageUrl: row.image_url || null,
      isAvailable: !['0', 'false', 'no'].includes(String(row.is_available ?? '1').toLowerCase()),
    };
  });
}
