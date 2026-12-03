import { db } from '../../config/db.js';

const COLUMNS = ['id', 'name', 'sortOrder', 'isActive'];
const toCategory = (row) => ({ ...row, isActive: Boolean(row.isActive) });
const ORDER = [
  { column: 'sortOrder', order: 'asc' },
  { column: 'name', order: 'asc' },
];

export async function findActive() {
  const rows = await db('categories').where({ isActive: true }).orderBy(ORDER).select(COLUMNS);
  return rows.map(toCategory);
}

/** Semua kategori beserta jumlah menu aktif (belum dihapus) di dalamnya. */
export async function findAllWithMenuCount() {
  const rows = await db('categories')
    .leftJoin('menus', function joinMenus() {
      this.on('menus.categoryId', 'categories.id').andOnNull('menus.deletedAt');
    })
    .groupBy('categories.id')
    .select('categories.id', 'categories.name', 'categories.sortOrder', 'categories.isActive')
    .count({ menuCount: 'menus.id' })
    .orderBy([
      { column: 'categories.sortOrder', order: 'asc' },
      { column: 'categories.name', order: 'asc' },
    ]);
  return rows.map((row) => ({ ...toCategory(row), menuCount: Number(row.menuCount) }));
}

export async function findById(id) {
  const row = await db('categories').where({ id }).first(COLUMNS);
  return row ? toCategory(row) : null;
}

export async function insert(data) {
  const [id] = await db('categories').insert(data);
  return id;
}

export const update = (id, data) => db('categories').where({ id }).update(data);

export const remove = (id) => db('categories').where({ id }).del();

/** Menu yang masih mereferensikan kategori (termasuk yang sudah di-soft-delete, karena FK RESTRICT). */
export async function countMenusReferencing(id) {
  const row = await db('menus').where({ categoryId: id }).count({ total: '*' }).first();
  return Number(row?.total ?? 0);
}
