import { DAY_ORDER } from '@/lib/businessHours';
import type { DayKey } from '@/lib/businessHours';

/** Satu baris per hari pada form jam operasional. `open`/`close` berupa string kosong jika belum diisi. */
export interface HoursRow {
  day: DayKey;
  isClosed: boolean;
  open: string;
  close: string;
}

export const emptyHours = (): HoursRow[] =>
  DAY_ORDER.map((day) => ({ day, isClosed: false, open: '', close: '' }));
