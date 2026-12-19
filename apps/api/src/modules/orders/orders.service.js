
import { env } from '../../config/env.js';
import { ERROR_CODES, ORDER_STATUS, ORDER_TYPE } from '../../config/constants.js';
import { AppError } from '../../utils/AppError.js';
import { addDays, zonedDayStartToUtc } from '../../utils/date.js';
import { isDuplicateEntry } from '../../utils/dbErrors.js';
import { parsePagination } from '../../utils/pagination.js';
import { emptyToNull } from '../../utils/text.js';
import * as menusService from '../menus/menus.service.js';
import { generateOrderCode } from './orderCode.js';
import { assertTransition } from './orderStatus.js';
import * as ordersRepository from './orders.repository.js';

const MAX_CODE_ATTEMPTS = 5;
const MAX_QTY_PER_ITEM = 99;
const LARGE_PRICE_EXTRA = 5000;

const toItem = (item) => ({
  menuId: item.menuId,
  menuName: item.menuName,
  unitPrice: item.unitPrice,
  quantity: item.quantity,
  subtotal: item.subtotal,
  notes: item.notes ?? null,
  size: item.size ?? null,
  sugarLevel: item.sugarLevel ?? null,
  iceLevel: item.iceLevel ?? null,
});

const toPublicOrder = (order) => ({
  orderCode: order.orderCode,
  customerName: order.customerName,
  orderType: order.orderType,
  tableNumber: order.tableNumber,
  notes: order.notes,
  totalAmount: order.totalAmount,
  status: order.status,
  items: order.items.map(toItem),
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const toDashboardOrder = (order) => ({
  id: order.id,
  ...toPublicOrder(order),
  customerPhone: order.customerPhone,
  handledBy: order.handledBy,
  handledByName: order.handledByName ?? null,
});

/**
 * Menggabungkan item hanya jika menu dan semua pilihan kustomisasinya sama.
 */
function mergeItems(items) {
  const merged = new Map();

  for (const item of items) {
    const normalized = {
      menuId: item.menuId,
      quantity: item.quantity,
      size: item.size ?? null,
      sugarLevel: item.sugarLevel ?? null,
      iceLevel: item.iceLevel ?? null,
      notes: emptyToNull(item.notes),
    };

    const key = JSON.stringify([
      normalized.menuId,
      normalized.size,
      normalized.sugarLevel,
      normalized.iceLevel,
      normalized.notes,
    ]);

    const existing = merged.get(key);

    if (!existing) {
      merged.set(key, normalized);
    } else {
      existing.quantity += normalized.quantity;
    }
  }

  return [...merged.values()];
}

// ---- Publik ----
export async function create(payload) {
  const lines = mergeItems(payload.items);

  const overLimit = lines.findIndex((line) => line.quantity > MAX_QTY_PER_ITEM);

  if (overLimit >= 0) {
    throw AppError.badRequest('Jumlah pesanan terlalu banyak', [
      { field: 'items', message: `Maksimal ${MAX_QTY_PER_ITEM} porsi per varian menu` },
    ]);
  }

  const menus = await menusService.getAvailableByIds(
    [...new Set(lines.map((line) => line.menuId))],
  );

  const menuById = new Map(menus.map((menu) => [menu.id, menu]));

  const unavailable = payload.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !menuById.has(item.menuId))
    .map(({ index }) => ({
      field: `items[${index}].menuId`,
      message: 'Menu tidak tersedia',
    }));

  if (unavailable.length > 0) {
    throw AppError.conflict(
      ERROR_CODES.MENU_UNAVAILABLE,
      'Ada menu yang sedang tidak tersedia. Perbarui keranjang lalu coba lagi.',
      unavailable,
    );
  }

  const orderItems = lines.map((line) => {
    const menu = menuById.get(line.menuId);

    // Kustomisasi minuman hanya berlaku untuk kategori Coffee dan Non Coffee.
    const category = String(menu.categoryName ?? '').toLowerCase();
    const isDrink = category.includes('coffee');

    const size = isDrink ? line.size ?? 'regular' : null;
    const sugarLevel = isDrink ? line.sugarLevel ?? 'normal' : null;
    const iceLevel = isDrink ? line.iceLevel ?? 'normal' : null;

    const unitPrice =
      menu.price + (isDrink && size === 'large' ? LARGE_PRICE_EXTRA : 0);

    return {
      menuId: menu.id,
      menuName: menu.name,
      unitPrice,
      quantity: line.quantity,
      subtotal: unitPrice * line.quantity,
      notes: line.notes,
      size,
      sugarLevel,
      iceLevel,
    };
  });

  const totalAmount = orderItems.reduce((sum, item) => sum + item.subtotal, 0);
  const isDineIn = payload.orderType === ORDER_TYPE.DINE_IN;

  for (let attempt = 1; attempt <= MAX_CODE_ATTEMPTS; attempt += 1) {
    const orderCode = generateOrderCode();

    try {
      await ordersRepository.createWithItems(
        {
          orderCode,
          customerName: payload.customerName,
          customerPhone: emptyToNull(payload.customerPhone),
          orderType: payload.orderType,
          tableNumber: isDineIn ? emptyToNull(payload.tableNumber) : null,
          notes: emptyToNull(payload.notes),
          totalAmount,
          status: ORDER_STATUS.PENDING,
        },
        orderItems,
      );

      return toPublicOrder(await ordersRepository.findByCode(orderCode));
    } catch (err) {
      if (!isDuplicateEntry(err) || attempt === MAX_CODE_ATTEMPTS) throw err;
    }
  }

  throw new Error('unreachable');
}

export async function getByCode(orderCode) {
  const order = await ordersRepository.findByCode(orderCode);

  if (!order) {
    throw AppError.notFound('Pesanan tidak ditemukan. Periksa kembali kodenya.');
  }

  return toPublicOrder(order);
}

// ---- Dashboard (staf dan admin) ----
export async function listForDashboard(query) {
  const { page, limit, offset } = parsePagination(query);
  const tz = env.APP_TIMEZONE;

  const { rows, total } = await ordersRepository.findDashboardList({
    status: query.status,
    search: query.search,
    from: query.dateFrom ? zonedDayStartToUtc(query.dateFrom, tz) : undefined,
    to: query.dateTo ? zonedDayStartToUtc(addDays(query.dateTo, 1), tz) : undefined,
    sort: query.sort ?? 'newest',
    limit,
    offset,
  });

  return { items: rows.map(toDashboardOrder), meta: { page, limit, total } };
}

export const getSummary = () => ordersRepository.countActiveByStatus();

export async function getById(id) {
  const order = await ordersRepository.findById(id);

  if (!order) throw AppError.notFound('Pesanan tidak ditemukan');

  return toDashboardOrder(order);
}

export async function updateStatus(id, status, userId) {
  const order = await ordersRepository.findById(id);

  if (!order) throw AppError.notFound('Pesanan tidak ditemukan');

  assertTransition(order.status, status);

  const changed = await ordersRepository.updateStatus(id, order.status, status, userId);

  if (changed === 0) {
    throw AppError.conflict(
      ERROR_CODES.INVALID_STATUS_TRANSITION,
      'Status pesanan baru saja berubah. Muat ulang lalu coba lagi.',
    );
  }

  return getById(id);
}
