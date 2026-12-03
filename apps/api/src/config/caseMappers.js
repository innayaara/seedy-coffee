// Pemetaan nama kolom: kode memakai camelCase, database memakai snake_case.
// (knexSnakeCaseMappers milik Objection.js, jadi untuk Knex murni dibuat sendiri.)
// Hanya kunci tingkat atas yang diubah, isi kolom JSON dibiarkan apa adanya.

const toSnake = (str) => str.replace(/[A-Z]/g, (ch) => `_${ch.toLowerCase()}`);
const toCamel = (str) => str.replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());

const isRow = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  !(value instanceof Date) &&
  !Buffer.isBuffer(value);

function camelizeRow(row) {
  const result = {};
  for (const key of Object.keys(row)) result[toCamel(key)] = row[key];
  return result;
}

/** Dipakai sebagai `wrapIdentifier` Knex: camelCase -> snake_case. */
export function wrapIdentifier(value, origImpl) {
  if (value === '*') return origImpl(value);
  return origImpl(toSnake(value));
}

/** Dipakai sebagai `postProcessResponse` Knex: snake_case -> camelCase. */
export function postProcessResponse(result) {
  if (Array.isArray(result)) return result.map((item) => (isRow(item) ? camelizeRow(item) : item));
  if (isRow(result)) return camelizeRow(result);
  return result;
}
