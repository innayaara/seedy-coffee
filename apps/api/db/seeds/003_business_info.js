/**
 * Membuat satu baris info usaha berisi placeholder.
 * Alamat, WhatsApp, jam operasional, dll. diisi pemilik lewat dashboard admin.
 */
export async function seed(knex) {
  await knex('business_info')
    .insert({
      id: 1,
      name: 'Seedy Coffee',
      description: null,
      address: null,
      maps_url: null,
      whatsapp_number: null,
      instagram_url: null,
      operating_hours: null,
    })
    .onConflict('id')
    .ignore();
  console.log('[seed] business_info siap (placeholder).');
}
