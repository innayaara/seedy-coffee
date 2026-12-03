export async function up(knex) {
  await knex.schema.createTable('business_info', (table) => {
    // Tabel ini hanya boleh punya SATU baris (id = 1)
    table.specificType('id', 'TINYINT UNSIGNED').primary();
    table.string('name', 120).notNullable();
    table.text('description').nullable();
    table.string('address', 255).nullable();
    table.string('maps_url', 255).nullable();
    // Format internasional tanpa tanda plus, mis. 62xxxxxxxxxx
    table.string('whatsapp_number', 20).nullable();
    table.string('instagram_url', 255).nullable();
    // Contoh: [{"day":"mon","open":"08:00","close":"22:00","isClosed":false}]
    table.json('operating_hours').nullable();
    table
      .timestamp('updated_at')
      .notNullable()
      .defaultTo(knex.raw('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'));
  });

  await knex.raw(
    'ALTER TABLE business_info ADD CONSTRAINT chk_business_info_single_row CHECK (id = 1)',
  );
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('business_info');
}
