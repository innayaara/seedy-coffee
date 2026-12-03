import { addTimestamps } from '../helpers/timestamps.js';

export async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.increments('id');
    table.string('name', 100).notNullable();
    table.string('email', 120).notNullable().unique();
    table.string('password_hash', 255).notNullable();
    table.enu('role', ['admin', 'staff']).notNullable().defaultTo('staff');
    table.boolean('is_active').notNullable().defaultTo(true);
    table.datetime('last_login_at').nullable();
    addTimestamps(knex, table);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('users');
}
