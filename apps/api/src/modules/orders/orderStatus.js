import { ORDER_STATUS as S } from '../../config/constants.js';
import { AppError } from '../../utils/AppError.js';
import { ERROR_CODES } from '../../config/constants.js';

/**
 * Aturan transisi status pesanan (satu-satunya sumber kebenaran).
 * Cermin untuk UX ada di apps/web/src/features/orders/types.ts (NEXT_ORDER_STATUSES).
 */
const TRANSITIONS = Object.freeze({
  [S.PENDING]: [S.PROCESSING, S.CANCELLED],
  [S.PROCESSING]: [S.READY, S.CANCELLED],
  [S.READY]: [S.COMPLETED],
  [S.COMPLETED]: [],
  [S.CANCELLED]: [],
});

export const canTransition = (from, to) => TRANSITIONS[from]?.includes(to) ?? false;

export const nextStatuses = (from) => TRANSITIONS[from] ?? [];

export function assertTransition(from, to) {
  if (!canTransition(from, to)) {
    throw AppError.conflict(
      ERROR_CODES.INVALID_STATUS_TRANSITION,
      `Status pesanan tidak bisa diubah dari "${from}" ke "${to}"`,
    );
  }
}
