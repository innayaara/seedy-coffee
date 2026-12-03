/** Tanggal hari ini (YYYY-MM-DD) pada zona waktu tertentu, mis. "Asia/Makassar". */
export function todayInTimezone(timeZone) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Selisih menit zona waktu terhadap UTC pada instan tertentu (WITA = 480). */
function offsetMinutes(timeZone, instant) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  const asUtc = Date.UTC(
    get('year'),
    get('month') - 1,
    get('day'),
    get('hour'),
    get('minute'),
    get('second'),
  );
  return Math.round((asUtc - Math.floor(instant.getTime() / 1000) * 1000) / 60000);
}

/** Awal hari (00:00) tanggal YYYY-MM-DD di zona waktu tertentu, sebagai instan UTC. */
export function zonedDayStartToUtc(dateStr, timeZone) {
  const guess = new Date(`${dateStr}T00:00:00Z`);
  return new Date(guess.getTime() - offsetMinutes(timeZone, guess) * 60000);
}

export function addDays(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
