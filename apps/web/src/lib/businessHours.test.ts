import { describe, expect, it } from 'vitest';
import { formatHoursLines, getOpenStatus, summarizeDailyHours } from './businessHours';
import type { DayKey, OperatingHour } from './businessHours';

const DAYS: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const everyDay = (open: string, close: string): OperatingHour[] =>
  DAYS.map((day) => ({ day, open, close, isClosed: false }));

// 2026-11-30 adalah hari Senin. WITA = UTC+8, jadi 10:00 WITA = 02:00Z.
const wita = (isoLocal: string) => new Date(`${isoLocal}+08:00`);

describe('formatHoursLines', () => {
  it('menggabungkan semua hari yang sama menjadi "Setiap Hari"', () => {
    expect(formatHoursLines(everyDay('08:00', '23:00'))).toEqual([
      'Setiap Hari: 08.00 – 23.00 WITA',
    ]);
  });

  it('mengelompokkan hari berurutan dengan jam sama dan menandai hari libur', () => {
    const hours = everyDay('08:00', '22:00').map((h) =>
      h.day === 'sat' || h.day === 'sun' ? { ...h, open: '09:00', close: '23:00' } : h,
    );
    hours[2] = { day: 'wed', open: null, close: null, isClosed: true };
    expect(formatHoursLines(hours)).toEqual([
      'Senin – Selasa: 08.00 – 22.00 WITA',
      'Rabu: Tutup',
      'Kamis – Jumat: 08.00 – 22.00 WITA',
      'Sabtu – Minggu: 09.00 – 23.00 WITA',
    ]);
  });

  it('mengembalikan array kosong jika belum diisi', () => {
    expect(formatHoursLines(null)).toEqual([]);
    expect(formatHoursLines([])).toEqual([]);
  });
});

describe('summarizeDailyHours', () => {
  it('meringkas jika jam semua hari sama', () => {
    expect(summarizeDailyHours(everyDay('08:00', '23:00'))).toBe(
      'Buka setiap hari 08.00 - 23.00 WITA',
    );
  });
  it('null jika jam berbeda-beda, ada yang libur, atau belum diisi', () => {
    const mixed = everyDay('08:00', '23:00');
    mixed[6] = { ...mixed[6], close: '21:00' };
    expect(summarizeDailyHours(mixed)).toBeNull();
    expect(summarizeDailyHours(null)).toBeNull();
    expect(
      summarizeDailyHours(DAYS.map((day) => ({ day, open: null, close: null, isClosed: true }))),
    ).toBeNull();
  });
});

describe('getOpenStatus', () => {
  const hours = everyDay('08:00', '23:00');

  it('buka di dalam jam operasional (zona waktu WITA)', () => {
    expect(getOpenStatus(hours, wita('2026-11-30T10:00:00'))).toBe('open');
    expect(getOpenStatus(hours, wita('2026-11-30T08:00:00'))).toBe('open'); // tepat jam buka
  });

  it('tutup sebelum buka, tepat jam tutup, dan sesudah tutup', () => {
    expect(getOpenStatus(hours, wita('2026-11-30T07:59:00'))).toBe('closed');
    expect(getOpenStatus(hours, wita('2026-11-30T23:00:00'))).toBe('closed');
    expect(getOpenStatus(hours, wita('2026-11-30T23:30:00'))).toBe('closed');
  });

  it('memakai zona waktu usaha, bukan zona waktu perangkat', () => {
    // 02:30Z = 10:30 WITA (buka) walaupun masih dini hari di UTC
    expect(getOpenStatus(hours, new Date('2026-11-30T02:30:00Z'))).toBe('open');
    // 16:30Z = 00:30 WITA hari berikutnya (tutup)
    expect(getOpenStatus(hours, new Date('2026-11-30T16:30:00Z'))).toBe('closed');
  });

  it('hari libur selalu tutup', () => {
    const closedMonday = hours.map((h) =>
      h.day === 'mon' ? { ...h, isClosed: true, open: null, close: null } : h,
    );
    expect(getOpenStatus(closedMonday, wita('2026-11-30T10:00:00'))).toBe('closed');
  });

  it('mendukung jam melewati tengah malam (18.00 - 02.00)', () => {
    const night = everyDay('18:00', '02:00');
    expect(getOpenStatus(night, wita('2026-11-30T23:00:00'))).toBe('open'); // sebelum tengah malam
    expect(getOpenStatus(night, wita('2026-12-01T01:00:00'))).toBe('open'); // sisa shift semalam
    expect(getOpenStatus(night, wita('2026-12-01T03:00:00'))).toBe('closed');
    expect(getOpenStatus(night, wita('2026-11-30T12:00:00'))).toBe('closed');
  });

  it('unknown jika jam belum diisi', () => {
    expect(getOpenStatus(null)).toBe('unknown');
    expect(getOpenStatus([])).toBe('unknown');
  });
});
