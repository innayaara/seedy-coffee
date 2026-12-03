/**
 * Menambahkan kolom created_at dan updated_at.
 * updated_at ikut diperbarui otomatis oleh MySQL setiap baris berubah.
 */
export function addTimestamps(knex, table) {
  table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
  table
    .timestamp('updated_at')
    .notNullable()
    .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
}
