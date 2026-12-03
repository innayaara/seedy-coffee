import { db } from '../../config/db.js';
import { ORDER_STATUS } from '../../config/constants.js';

const ORDER_COLUMNS = [
  'orders.id',
  'orders.orderCode',
  'orders.customerName',
  'orders.customerPhone',
  'orders.orderType',
  'orders.tableNumber',
  'orders.notes',
  'orders.totalAmount',
  'orders.status',
  'orders.handledBy',
  'users.name as handledByName',
  'orders.createdAt',
  'orders.updatedAt',
];

const ITEM_COLUMNS = [
  'orderId',
  'menuId',
  'menuName',
  'unitPrice',
  'quantity',
  'subtotal',
  'notes',
];

const baseQuery = () => db('orders').leftJoin('users', 'users.id', 'orders.handledBy');

/** Menempelkan `items` ke setiap order dengan satu query tambahan (bukan N+1). */
async function attachItems(orders) {
  if (orders.length === 0) return orders;
  const items = await db('order_items')
    .whereIn(
      'orderId',
      orders.map((o) => o.id),
    )
    .orderBy('id')
    .select(ITEM_COLUMNS);

  const byOrder = new Map();
  for (const { orderId, ...item } of items) {
    if (!byOrder.has(orderId)) byOrder.set(orderId, []);
    byOrder.get(orderId).push(item);
  }
  return orders.map((order) => ({ ...order, items: byOrder.get(order.id) ?? [] }));
}

const escapeLike = (text) => text.replace(/[\\%_]/g, (ch) => `\\${ch}`);

/** Menyimpan order + item dalam satu transaksi. Mengembalikan id order. */
export function createWithItems(order, items) {
  return db.transaction(async (trx) => {
    const [orderId] = await trx('orders').insert(order);
    await trx('order_items').insert(items.map((item) => ({ ...item, orderId })));
    return orderId;
  });
}

export async function findByCode(orderCode) {
  const row = await baseQuery().where('orders.orderCode', orderCode).first(ORDER_COLUMNS);
  return row ? (await attachItems([row]))[0] : null;
}

export async function findById(id) {
  const row = await baseQuery().where('orders.id', id).first(ORDER_COLUMNS);
  return row ? (await attachItems([row]))[0] : null;
}

/**
 * @param {{status?: string, search?: string, from?: Date, to?: Date, sort: 'newest'|'oldest', limit: number, offset: number}} filters
 *   `from` inklusif, `to` eksklusif (instan UTC).
 */
export async function findDashboardList({ status, search, from, to, sort, limit, offset }) {
  const query = baseQuery();
  if (status) query.where('orders.status', status);
  if (from) query.where('orders.createdAt', '>=', from);
  if (to) query.where('orders.createdAt', '<', to);
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    query.where((qb) =>
      qb.where('orders.orderCode', 'like', pattern).orWhere('orders.customerName', 'like', pattern),
    );
  }

  const countRow = await query.clone().count({ total: '*' }).first();
  const direction = sort === 'oldest' ? 'asc' : 'desc';
  const rows = await query
    .clone()
    .select(ORDER_COLUMNS)
    .orderBy([
      { column: 'orders.createdAt', order: direction },
      { column: 'orders.id', order: direction },
    ])
    .limit(limit)
    .offset(offset);

  return { rows: await attachItems(rows), total: Number(countRow?.total ?? 0) };
}

/** Jumlah pesanan aktif per status, untuk lencana tab di dashboard staf. */
export async function countActiveByStatus() {
  const rows = await db('orders')
    .whereIn('status', [ORDER_STATUS.PENDING, ORDER_STATUS.PROCESSING, ORDER_STATUS.READY])
    .groupBy('status')
    .select('status')
    .count({ count: '*' });

  const counts = { pending: 0, processing: 0, ready: 0 };
  for (const row of rows) counts[row.status] = Number(row.count);
  return counts;
}

/**
 * Mengubah status hanya jika status saat ini masih `fromStatus` (menghindari balapan antar staf).
 * @returns {Promise<number>} jumlah baris yang berubah (0 = status sudah diubah orang lain)
 */
export const updateStatus = (id, fromStatus, toStatus, handledBy) =>
  db('orders').where({ id, status: fromStatus }).update({ status: toStatus, handledBy });
