import { describe, expect, it } from 'vitest';
import { formatDate, timeAgo, todayInBusinessZone } from './formatDate';
import { formatRupiah } from './formatRupiah';

describe('formatRupiah', () => {
  it('memakai pemisah ribuan titik tanpa desimal', () => {
    expect(formatRupiah(28000).replace(/\s/g, ' ')).toBe('Rp 28.000');
    expect(formatRupiah(0).replace(/\s/g, ' ')).toBe('Rp 0');
    expect(formatRupiah(1250000).replace(/\s/g, ' ')).toBe('Rp 1.250.000');
  });
});

describe('timeAgo', () => {
  const now = new Date('2026-11-30T10:00:00Z');
  it('menyatakan selisih dalam menit, jam, dan hari', () => {
    expect(timeAgo('2026-11-30T09:59:40Z', now)).toBe('baru saja');
    expect(timeAgo('2026-11-30T09:55:00Z', now)).toBe('5 menit yang lalu');
    expect(timeAgo('2026-11-30T07:00:00Z', now)).toBe('3 jam yang lalu');
    expect(timeAgo('2026-11-29T10:00:00Z', now)).toBe('kemarin');
    expect(timeAgo('2026-11-27T10:00:00Z', now)).toBe('3 hari yang lalu');
  });
});

describe('zona waktu usaha', () => {
  it('todayInBusinessZone memakai WITA (bisa berbeda hari dengan UTC)', () => {
    // 20:00Z tanggal 30 = 04:00 WITA tanggal 1 berikutnya
    expect(todayInBusinessZone(new Date('2026-11-30T20:00:00Z'))).toBe('2026-12-01');
    expect(todayInBusinessZone(new Date('2026-11-30T10:00:00Z'))).toBe('2026-11-30');
  });
  it('formatDate memformat tanggal Indonesia', () => {
    expect(formatDate('2026-11-30T04:00:00Z')).toMatch(/30/);
  });
});
