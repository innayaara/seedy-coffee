
export async function up(knex) {
  await knex.schema.alterTable('order_items', (table) => {
    table.string('size', 20).nullable();
    table.string('sugar_level', 20).nullable();
    table.string('ice_level', 20).nullable();
  });
}

export async function down(knex) {
  await knex.schema.alterTable('order_items', (table) => {
    table.dropColumn('size');
    table.dropColumn('sugar_level');
    table.dropColumn('ice_level');
  });
}
