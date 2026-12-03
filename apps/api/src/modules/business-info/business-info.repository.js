import { db } from '../../config/db.js';

const BUSINESS_INFO_ID = 1;

// MySQL mengembalikan kolom JSON sebagai objek, MariaDB sebagai string
const parseJson = (value) => {
  if (typeof value !== 'string') return value ?? null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export async function get() {
  const row = await db('business_info')
    .where({ id: BUSINESS_INFO_ID })
    .first(
      'name',
      'description',
      'address',
      'mapsUrl',
      'whatsappNumber',
      'instagramUrl',
      'operatingHours',
    );
  return row ? { ...row, operatingHours: parseJson(row.operatingHours) } : null;
}

/** Menyimpan ke baris tunggal id = 1 (operating_hours disimpan sebagai JSON). */
export async function upsert(data) {
  const row = {
    id: BUSINESS_INFO_ID,
    ...data,
    operatingHours: data.operatingHours ? JSON.stringify(data.operatingHours) : null,
  };
  await db('business_info').insert(row).onConflict('id').merge();
}
