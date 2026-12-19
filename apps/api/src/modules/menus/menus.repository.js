
import { db } from '../../config/db.js';

const SELECT_COLUMNS = [
  'menus.id',
  'menus.categoryId',
  'categories.name as categoryName',
  'menus.name',
  'menus.description',
  'menus.price',
  'menus.imageUrl',
  'menus.isAvailable',
];

const toMenu = (row) => ({ ...row, isAvailable: Boolean(row.isAvailable) });

const escapeLike = (text) => text.replace(/[\\%_]/g, (ch) => `\\${ch}`);

/** Query dasar: menu belum dihapus (soft delete), tersedia, dan kategorinya aktif. */
const publicBase = () =>
  db('menus')
    .join('categories', 'categories.id', 'menus.categoryId')
    .whereNull('menus.deletedAt')
    .where('menus.isAvailable', true)
    .where('categories.isActive', true);

/** Menu dengan gambar diprioritaskan sebelum pagination. */
export async function findPublicList({ categoryId, search, limit, offset }) {
  const query = publicBase();

  if (categoryId) query.where('menus.categoryId', categoryId);
  if (search) query.where('menus.name', 'like', `%${escapeLike(search)}%`);

  const countRow = await query.clone().count({ total: '*' }).first();

  const rows = await query
    .clone()
    .select(SELECT_COLUMNS)
    .orderByRaw(`
      CASE
        WHEN menus.image_url IS NULL OR TRIM(menus.image_url) = '' THEN 1
        ELSE 0
      END ASC
    `)
    .orderBy([
      { column: 'categories.sortOrder', order: 'asc' },
      { column: 'menus.name', order: 'asc' },
    ])
    .limit(limit)
    .offset(offset);

  return { rows: rows.map(toMenu), total: Number(countRow?.total ?? 0) };
}

export async function findPublicById(id) {
  const row = await publicBase().where('menus.id', id).first(SELECT_COLUMNS);
  return row ? toMenu(row) : null;
}

/** Semua menu tersedia (tanpa paginasi) untuk konteks Asisten Seedy. */
export async function findAllAvailable() {
  const rows = await publicBase()
    .select(SELECT_COLUMNS)
    .orderBy([
      { column: 'categories.sortOrder', order: 'asc' },
      { column: 'menus.name', order: 'asc' },
    ]);

  return rows.map(toMenu);
}

/** Dipakai modul orders untuk menghitung harga dari database. */
export async function findAvailableByIds(ids) {
  if (ids.length === 0) return [];

  const rows = await publicBase()
    .whereIn('menus.id', ids)
    .select(SELECT_COLUMNS);

  return rows.map(toMenu);
}

// ---- Admin: semua menu yang belum dihapus, termasuk yang tidak tersedia ----
const adminBase = () =>
  db('menus')
    .join('categories', 'categories.id', 'menus.categoryId')
    .whereNull('menus.deletedAt');

export async function findAdminList({ categoryId, search, limit, offset }) {
  const query = adminBase();

  if (categoryId) query.where('menus.categoryId', categoryId);
  if (search) query.where('menus.name', 'like', `%${escapeLike(search)}%`);

  const countRow = await query.clone().count({ total: '*' }).first();

  const rows = await query
    .clone()
    .select(SELECT_COLUMNS)
    .orderBy([
      { column: 'categories.sortOrder', order: 'asc' },
      { column: 'menus.name', order: 'asc' },
    ])
    .limit(limit)
    .offset(offset);

  return { rows: rows.map(toMenu), total: Number(countRow?.total ?? 0) };
}

export async function findAdminById(id) {
  const row = await adminBase().where('menus.id', id).first(SELECT_COLUMNS);
  return row ? toMenu(row) : null;
}

export async function insert(data) {
  const [id] = await db('menus').insert(data);
  return id;
}

export const update = (id, data) =>
  db('menus').where({ id }).whereNull('deletedAt').update(data);

export const setAvailability = (id, isAvailable) =>
  db('menus').where({ id }).whereNull('deletedAt').update({ isAvailable });

/** Soft delete: baris tetap ada agar riwayat pesanan utuh. */
export const softDelete = (id) =>
  db('menus')
    .where({ id })
    .whereNull('deletedAt')
    .update({ deletedAt: db.fn.now(), isAvailable: false });
