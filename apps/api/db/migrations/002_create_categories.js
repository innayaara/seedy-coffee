import { addTimestamps } from '../helpers/timestamps.js';

export async function up(knex) {
  await knex.schema.createTable('categories', (table) => {
    table.increments('id');
    table.string('name', 60).notNullable().unique();
    table.smallint('sort_order').notNullable().defaultTo(0);
    table.boolean('is_active').notNullable().defaultTo(true);
    addTimestamps(knex, table);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('categories');
}
