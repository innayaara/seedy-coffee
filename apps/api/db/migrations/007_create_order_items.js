export async function up(knex) {
  await knex.schema.createTable('order_items', (table) => {
    table.bigIncrements('id');
    table
      .bigInteger('order_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('orders')
      .onDelete('CASCADE');
    table
      .integer('menu_id')
      .unsigned()
      .notNullable()
      .references('id')
      .inTable('menus')
      .onDelete('RESTRICT');
    // Snapshot saat order dibuat, supaya perubahan menu/harga tidak mengubah riwayat
    table.string('menu_name', 120).notNullable();
    table.integer('unit_price').unsigned().notNullable();
    table.smallint('quantity').unsigned().notNullable();
    table.integer('subtotal').unsigned().notNullable();
    table.string('notes', 255).nullable();
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('order_items');
}
