export const DEFAULT_LIMIT = 20;
export const MAX_LIMIT = 100;

/** Mengubah { page, limit } hasil validasi menjadi { page, limit, offset }. */
export function parsePagination({ page = 1, limit = DEFAULT_LIMIT } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || DEFAULT_LIMIT, 1), MAX_LIMIT);
  const safePage = Math.max(Number(page) || 1, 1);
  return { page: safePage, limit: safeLimit, offset: (safePage - 1) * safeLimit };
}
