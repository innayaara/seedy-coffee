import { addTimestamps } from '../helpers/timestamps.js';

export async function up(knex) {
  await knex.schema.createTable('orders', (table) => {
    table.bigIncrements('id');
    table.string('order_code', 20).notNullable().unique();
    table.string('customer_name', 100).notNullable();
    table.string('customer_phone', 20).nullable();
    table.enu('order_type', ['dine_in', 'takeaway']).notNullable().defaultTo('dine_in');
    table.string('table_number', 10).nullable();
    table.string('notes', 255).nullable();
    table.integer('total_amount').unsigned().notNullable();
    table
      .enu('status', ['pending', 'processing', 'ready', 'completed', 'cancelled'])
      .notNullable()
      .defaultTo('pending');
    table
      .integer('handled_by')
      .unsigned()
      .nullable()
      .references('id')
      .inTable('users')
      .onDelete('SET NULL');
    addTimestamps(knex, table);

    table.index(['status', 'created_at']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('orders');
}
