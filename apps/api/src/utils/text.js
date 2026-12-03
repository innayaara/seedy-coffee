/** Mengubah string kosong/spasi menjadi null (agar kolom opsional konsisten di database). */
export const emptyToNull = (value) => {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed === '' ? null : trimmed;
};
