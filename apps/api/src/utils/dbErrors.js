/** Pelanggaran UNIQUE di MySQL/MariaDB. */
export const isDuplicateEntry = (err) => err?.code === 'ER_DUP_ENTRY';
