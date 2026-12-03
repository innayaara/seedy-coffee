import { db } from '../../config/db.js';

const COLUMNS = ['id', 'title', 'description', 'bannerUrl', 'startDate', 'endDate', 'isActive'];
const toPromotion = (row) => ({ ...row, isActive: Boolean(row.isActive) });

/** Promo aktif: is_active dan `today` (YYYY-MM-DD) berada dalam rentang tanggalnya. */
export const findActive = (today) =>
  db('promotions')
    .where({ isActive: true })
    .where('startDate', '<=', today)
    .where('endDate', '>=', today)
    .orderBy('startDate', 'desc')
    .select(COLUMNS);

export async function findAll() {
  const rows = await db('promotions')
    .orderBy([
      { column: 'startDate', order: 'desc' },
      { column: 'id', order: 'desc' },
    ])
    .select(COLUMNS);
  return rows.map(toPromotion);
}

export async function findById(id) {
  const row = await db('promotions').where({ id }).first(COLUMNS);
  return row ? toPromotion(row) : null;
}

export async function insert(data) {
  const [id] = await db('promotions').insert(data);
  return id;
}

export const update = (id, data) => db('promotions').where({ id }).update(data);

export const remove = (id) => db('promotions').where({ id }).del();
