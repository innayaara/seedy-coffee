export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface OperatingHour {
  day: DayKey;
  open: string | null; // "HH:mm"
  close: string | null; // "HH:mm"
  isClosed: boolean;
}

export const BUSINESS_TIME_ZONE = 'Asia/Makassar';
export const BUSINESS_TZ_LABEL = 'WITA';

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_LABEL: Record<DayKey, string> = {
  mon: 'Senin',
  tue: 'Selasa',
  wed: 'Rabu',
  thu: 'Kamis',
  fri: 'Jumat',
  sat: 'Sabtu',
  sun: 'Minggu',
};

const dot = (time: string) => time.replace(':', '.');

function dayText(entry: OperatingHour): string {
  if (entry.isClosed || !entry.open || !entry.close) return 'Tutup';
  return `${dot(entry.open)} – ${dot(entry.close)} ${BUSINESS_TZ_LABEL}`;
}

const sorted = (hours: OperatingHour[]) =>
  [...hours].sort((a, b) => DAY_ORDER.indexOf(a.day) - DAY_ORDER.indexOf(b.day));

/**
 * Meringkas jam operasional menjadi baris teks, menggabungkan hari berurutan yang jamnya sama.
 * Contoh: ["Senin – Jumat: 08.00 – 22.00 WITA", "Sabtu – Minggu: 09.00 – 23.00 WITA"]
 */
export function formatHoursLines(hours: OperatingHour[] | null | undefined): string[] {
  if (!hours || hours.length === 0) return [];
  const days = sorted(hours);

  if (days.length === DAY_ORDER.length && days.every((d) => dayText(d) === dayText(days[0]))) {
    return [`Setiap Hari: ${dayText(days[0])}`];
  }

  const groups: { from: OperatingHour; to: OperatingHour }[] = [];
  for (const day of days) {
    const last = groups[groups.length - 1];
    const adjacent =
      last &&
      DAY_ORDER.indexOf(day.day) === DAY_ORDER.indexOf(last.to.day) + 1 &&
      dayText(day) === dayText(last.from);
    if (adjacent) last.to = day;
    else groups.push({ from: day, to: day });
  }

  return groups.map(({ from, to }) => {
    const label =
      from.day === to.day ? DAY_LABEL[from.day] : `${DAY_LABEL[from.day]} – ${DAY_LABEL[to.day]}`;
    return `${label}: ${dayText(from)}`;
  });
}

/** "Buka setiap hari 08.00 - 23.00 WITA" jika jam semua hari sama; selain itu null. */
export function summarizeDailyHours(hours: OperatingHour[] | null | undefined): string | null {
  if (!hours || hours.length !== DAY_ORDER.length) return null;
  const first = hours[0];
  const same = hours.every(
    (h) => h.isClosed === first.isClosed && h.open === first.open && h.close === first.close,
  );
  if (!same || first.isClosed || !first.open || !first.close) return null;
  return `Buka setiap hari ${dot(first.open)} - ${dot(first.close)} ${BUSINESS_TZ_LABEL}`;
}

const toMinutes = (time: string) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

const WEEKDAY_TO_KEY: Record<string, DayKey> = {
  Mon: 'mon',
  Tue: 'tue',
  Wed: 'wed',
  Thu: 'thu',
  Fri: 'fri',
  Sat: 'sat',
  Sun: 'sun',
};

/** Hari dan menit-dalam-hari saat ini pada zona waktu usaha. */
function nowInBusinessZone(now: Date, timeZone: string): { day: DayKey; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '0';
  return {
    day: WEEKDAY_TO_KEY[get('weekday')],
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export type OpenStatus = 'open' | 'closed' | 'unknown';

/** Apakah usaha sedang buka? Mendukung jam yang melewati tengah malam (mis. 18.00 - 02.00). */
export function getOpenStatus(
  hours: OperatingHour[] | null | undefined,
  now: Date = new Date(),
  timeZone: string = BUSINESS_TIME_ZONE,
): OpenStatus {
  if (!hours || hours.length === 0) return 'unknown';

  const { day, minutes } = nowInBusinessZone(now, timeZone);
  const byDay = new Map(hours.map((h) => [h.day, h]));
  const today = byDay.get(day);
  const yesterday = byDay.get(DAY_ORDER[(DAY_ORDER.indexOf(day) + 6) % 7]);

  const isRunning = (entry?: OperatingHour) =>
    Boolean(entry && !entry.isClosed && entry.open && entry.close);

  if (isRunning(today)) {
    const open = toMinutes(today!.open!);
    const close = toMinutes(today!.close!);
    if (open < close ? minutes >= open && minutes < close : minutes >= open) return 'open';
  }
  if (isRunning(yesterday)) {
    const open = toMinutes(yesterday!.open!);
    const close = toMinutes(yesterday!.close!);
    if (close <= open && minutes < close) return 'open'; // sisa shift semalam
  }
  return 'closed';
}
