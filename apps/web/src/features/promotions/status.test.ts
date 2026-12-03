import { describe, expect, it } from 'vitest';
import { getPromoStatus } from './status';

const promo = { isActive: true, startDate: '2026-12-01', endDate: '2026-12-31' };

describe('getPromoStatus', () => {
  it('terjadwal, tayang (inklusif di kedua ujung), dan berakhir', () => {
    expect(getPromoStatus(promo, '2026-11-30')).toBe('scheduled');
    expect(getPromoStatus(promo, '2026-12-01')).toBe('live');
    expect(getPromoStatus(promo, '2026-12-31')).toBe('live');
    expect(getPromoStatus(promo, '2027-01-01')).toBe('ended');
  });
  it('nonaktif mengalahkan rentang tanggal', () => {
    expect(getPromoStatus({ ...promo, isActive: false }, '2026-12-15')).toBe('inactive');
  });
});
