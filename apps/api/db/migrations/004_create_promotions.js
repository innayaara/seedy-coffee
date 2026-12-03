import { addTimestamps } from '../helpers/timestamps.js';

export async function up(knex) {
  await knex.schema.createTable('promotions', (table) => {
    table.increments('id');
    table.string('title', 120).notNullable();
    table.text('description').nullable();
    table.string('banner_url', 255).nullable();
    table.date('start_date').notNullable();
    table.date('end_date').notNullable();
    table.boolean('is_active').notNullable().defaultTo(true);
    addTimestamps(knex, table);

    table.index(['is_active', 'start_date', 'end_date']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('promotions');
}
