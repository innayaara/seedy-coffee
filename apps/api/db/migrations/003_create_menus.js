import { addTimestamps } from '../helpers/timestamps.js';

export async function up(knex) {
  await knex.schema.createTable('menus', (table) => {
    table.increments('id');
    table
      .integer('category_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('categories')
      .onDelete('RESTRICT');
    table.string('name', 120).notNullable();
    table.text('description').nullable();
    // Harga dalam rupiah penuh (tanpa desimal)
    table.integer('price').unsigned().notNullable();
    table.string('image_url', 255).nullable();
    table.boolean('is_available').notNullable().defaultTo(true);
    // Soft delete: riwayat order tetap utuh walau menu dihapus
    table.datetime('deleted_at').nullable();
    addTimestamps(knex, table);

    table.index(['category_id', 'is_available']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('menus');
}
