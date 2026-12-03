import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, beforeEach, describe, it } from 'node:test';
// helpers.js HARUS diimpor pertama: ia memuat tests/setup.js yang mengatur env test sebelum config dibaca
import {
  api,
  app,
  connectTestDb,
  createCategory,
  createMenu,
  db,
  loginAs,
  request,
  resetData,
} from './helpers.js';
import { getChatContext } from '../../src/modules/chatbot/chatContext.service.js';

const dbReady = await connectTestDb();

describe('CRUD admin (MySQL)', { skip: !dbReady && 'MySQL tidak tersedia' }, () => {
  let admin;
  let staff;

  after(async () => {
    await resetData();
    await db.destroy();
  });
  beforeEach(async () => {
    await resetData();
    admin = (await loginAs('admin')).agent;
    staff = (await loginAs('staff')).agent;
  });

  it('endpoint admin: 401 tanpa login, 403 untuk staf', async () => {
    for (const [method, url] of [
      ['get', '/admin/categories'],
      ['get', '/admin/menus'],
      ['get', '/admin/promotions'],
      ['put', '/admin/business-info'],
      ['post', '/admin/uploads'],
    ]) {
      assert.equal(
        (await request(app)[method](api(url))).status,
        401,
        `${method} ${url} tanpa login`,
      );
      assert.equal((await staff[method](api(url))).status, 403, `${method} ${url} sebagai staf`);
    }
  });

  describe('Kategori', () => {
    it('create, duplikat nama (409), update, list dengan menuCount', async () => {
      const created = await admin
        .post(api('/admin/categories'))
        .send({ name: 'Coffee', sortOrder: 1 });
      assert.equal(created.status, 201);
      assert.equal(created.body.data.name, 'Coffee');
      assert.equal(created.body.data.isActive, true);

      const dup = await admin.post(api('/admin/categories')).send({ name: 'Coffee' });
      assert.equal(dup.status, 409);
      assert.equal(dup.body.error.code, 'CONFLICT');

      const id = created.body.data.id;
      await createMenu({ categoryId: id, name: 'M1' });
      await createMenu({ categoryId: id, name: 'M2', deletedAt: new Date() }); // tidak dihitung

      const updated = await admin
        .put(api(`/admin/categories/${id}`))
        .send({ name: 'Kopi', sortOrder: 2, isActive: false });
      assert.equal(updated.body.data.name, 'Kopi');
      assert.equal(updated.body.data.isActive, false);

      const list = await admin.get(api('/admin/categories'));
      assert.equal(list.body.data[0].menuCount, 1);
    });

    it('validasi nama kosong (400) dan id tidak ada (404)', async () => {
      assert.equal((await admin.post(api('/admin/categories')).send({ name: '  ' })).status, 400);
      assert.equal(
        (await admin.put(api('/admin/categories/9999')).send({ name: 'X' })).status,
        404,
      );
      assert.equal((await admin.delete(api('/admin/categories/9999'))).status, 404);
    });

    it('hapus kategori: ditolak jika dipakai menu, boleh jika kosong', async () => {
      const used = await createCategory('Dipakai');
      await createMenu({ categoryId: used });
      const blocked = await admin.delete(api(`/admin/categories/${used}`));
      assert.equal(blocked.status, 409);
      assert.equal(blocked.body.error.code, 'CONFLICT');

      const empty = await createCategory('Kosong');
      assert.equal((await admin.delete(api(`/admin/categories/${empty}`))).status, 200);
      assert.equal(await db('categories').where({ id: empty }).first(), undefined);
    });
  });

  describe('Menu', () => {
    const body = (categoryId, overrides = {}) => ({
      categoryId,
      name: 'Kopi Susu',
      description: 'deskripsi',
      price: 25000,
      imageUrl: '/images/menu/kopi-susu.jpg',
      isAvailable: true,
      ...overrides,
    });

    it('create → tampil di katalog publik; ketersediaan menyembunyikannya', async () => {
      const categoryId = await createCategory();
      const created = await admin.post(api('/admin/menus')).send(body(categoryId));
      assert.equal(created.status, 201);
      assert.equal(created.body.data.categoryName, 'Kategori A');
      const id = created.body.data.id;

      assert.equal((await request(app).get(api(`/menus/${id}`))).status, 200);
      assert.equal((await request(app).get(api('/menus'))).body.data.length, 1);

      const hidden = await admin
        .patch(api(`/admin/menus/${id}/availability`))
        .send({ isAvailable: false });
      assert.equal(hidden.body.data.isAvailable, false);
      assert.equal((await request(app).get(api(`/menus/${id}`))).status, 404);
      assert.equal((await request(app).get(api('/menus'))).body.data.length, 0);

      // admin tetap melihat menu yang tidak tersedia
      const adminList = await admin.get(api('/admin/menus'));
      assert.equal(adminList.body.data.length, 1);
      assert.equal(adminList.body.meta.total, 1);
    });

    it('update harga dan data lain; string kosong menjadi null', async () => {
      const categoryId = await createCategory();
      const id = (await admin.post(api('/admin/menus')).send(body(categoryId))).body.data.id;
      const res = await admin
        .put(api(`/admin/menus/${id}`))
        .send(body(categoryId, { price: 30000, description: '', imageUrl: '' }));
      assert.equal(res.status, 200);
      assert.equal(res.body.data.price, 30000);
      assert.equal(res.body.data.description, null);
      assert.equal(res.body.data.imageUrl, null);
    });

    it('validasi: kategori tidak ada, harga negatif/desimal, path gambar berbahaya', async () => {
      const categoryId = await createCategory();
      const noCategory = await admin.post(api('/admin/menus')).send(body(99999));
      assert.equal(noCategory.status, 400);
      assert.equal(noCategory.body.error.details[0].field, 'categoryId');

      for (const overrides of [
        { price: -1 },
        { price: 10.5 },
        { imageUrl: 'javascript:alert(1)' },
        { imageUrl: '../../etc/passwd' },
        { name: '' },
      ]) {
        const res = await admin.post(api('/admin/menus')).send(body(categoryId, overrides));
        assert.equal(res.status, 400, JSON.stringify(overrides));
      }
      assert.equal(
        (
          await admin
            .post(api('/admin/menus'))
            .send(body(categoryId, { imageUrl: 'https://cdn.contoh.com/a.jpg' }))
        ).status,
        201,
      );
    });

    it('filter admin: kategori, pencarian, paginasi', async () => {
      const a = await createCategory('A');
      const b = await createCategory('B');
      await createMenu({ categoryId: a, name: 'Latte' });
      await createMenu({ categoryId: a, name: 'Mocha' });
      await createMenu({ categoryId: b, name: 'Roti' });

      assert.equal((await admin.get(api(`/admin/menus?categoryId=${a}`))).body.data.length, 2);
      assert.equal((await admin.get(api('/admin/menus?search=rot'))).body.data.length, 1);
      const page = await admin.get(api('/admin/menus?limit=2&page=2'));
      assert.equal(page.body.data.length, 1);
      assert.equal(page.body.meta.total, 3);
    });

    it('hapus = soft delete: hilang dari katalog tetapi riwayat pesanan utuh', async () => {
      const categoryId = await createCategory();
      const id = (await admin.post(api('/admin/menus')).send(body(categoryId))).body.data.id;
      const order = await request(app)
        .post(api('/orders'))
        .send({
          customerName: 'Rani',
          orderType: 'takeaway',
          items: [{ menuId: id, quantity: 1 }],
        });
      assert.equal(order.status, 201);

      assert.equal((await admin.delete(api(`/admin/menus/${id}`))).status, 200);
      assert.equal((await request(app).get(api(`/menus/${id}`))).status, 404);
      assert.equal((await admin.get(api(`/admin/menus/${id}`))).status, 404);
      assert.equal((await admin.delete(api(`/admin/menus/${id}`))).status, 404);

      const tracked = await request(app).get(api(`/orders/${order.body.data.orderCode}`));
      assert.equal(tracked.body.data.items[0].menuName, 'Kopi Susu');
      // kategori masih dirujuk menu yang di-soft-delete
      assert.equal((await admin.delete(api(`/admin/categories/${categoryId}`))).status, 409);
    });

    it('konteks chatbot diperbarui seketika setelah admin mengubah menu', async () => {
      const categoryId = await createCategory();
      await getChatContext(); // mengisi cache
      await admin.post(api('/admin/menus')).send(body(categoryId, { name: 'Menu Baru Cache' }));
      const context = await getChatContext();
      assert.ok(context.menus.some((m) => m.name === 'Menu Baru Cache'));
    });
  });

  describe('Promosi', () => {
    const body = (overrides = {}) => ({
      title: 'Promo Uji',
      description: 'deskripsi',
      bannerUrl: '',
      startDate: '2020-01-01',
      endDate: '2099-12-31',
      isActive: true,
      ...overrides,
    });

    it('create, list, update, delete', async () => {
      const created = await admin.post(api('/admin/promotions')).send(body());
      assert.equal(created.status, 201);
      assert.equal(created.body.data.startDate, '2020-01-01');
      const id = created.body.data.id;

      const updated = await admin
        .put(api(`/admin/promotions/${id}`))
        .send(body({ title: 'Judul Baru' }));
      assert.equal(updated.body.data.title, 'Judul Baru');
      assert.equal((await admin.get(api('/admin/promotions'))).body.data.length, 1);

      assert.equal((await admin.delete(api(`/admin/promotions/${id}`))).status, 200);
      assert.equal((await admin.delete(api(`/admin/promotions/${id}`))).status, 404);
    });

    it('validasi tanggal: akhir sebelum awal, format salah', async () => {
      assert.equal(
        (await admin.post(api('/admin/promotions')).send(body({ endDate: '2019-12-31' }))).status,
        400,
      );
      assert.equal(
        (await admin.post(api('/admin/promotions')).send(body({ startDate: '01/01/2020' }))).status,
        400,
      );
    });

    it('publik hanya menampilkan promo aktif yang sedang berlaku', async () => {
      await admin.post(api('/admin/promotions')).send(body({ title: 'Berlaku' }));
      await admin.post(api('/admin/promotions')).send(body({ title: 'Nonaktif', isActive: false }));
      await admin
        .post(api('/admin/promotions'))
        .send(body({ title: 'Lewat', endDate: '2020-01-02' }));
      await admin
        .post(api('/admin/promotions'))
        .send(body({ title: 'Akan datang', startDate: '2098-01-01' }));

      const res = await request(app).get(api('/promotions'));
      assert.deepEqual(
        res.body.data.map((p) => p.title),
        ['Berlaku'],
      );
      assert.equal(res.body.data[0].isActive, undefined);
    });
  });

  describe('Info usaha', () => {
    const body = (overrides = {}) => ({
      name: 'Seedy Coffee',
      description: '',
      address: 'Alamat contoh',
      mapsUrl: 'https://maps.example.com/abc',
      whatsappNumber: '6281234567890',
      instagramUrl: '',
      operatingHours: [
        { day: 'mon', open: '08:00', close: '22:00', isClosed: false },
        { day: 'tue', open: null, close: null, isClosed: true },
      ],
      ...overrides,
    });

    it('404 jika belum diisi; PUT lalu GET mengembalikan data yang sama', async () => {
      assert.equal((await request(app).get(api('/business-info'))).status, 404);

      const put = await admin.put(api('/admin/business-info')).send(body());
      assert.equal(put.status, 200);
      const res = await request(app).get(api('/business-info'));
      assert.equal(res.body.data.address, 'Alamat contoh');
      assert.equal(res.body.data.description, null);
      assert.deepEqual(res.body.data.operatingHours, body().operatingHours);

      // update kedua mengganti baris yang sama (tetap satu baris)
      await admin.put(api('/admin/business-info')).send(body({ name: 'Nama Baru' }));
      assert.equal((await db('business_info').count({ n: '*' }).first()).n, 1);
      assert.equal((await request(app).get(api('/business-info'))).body.data.name, 'Nama Baru');
    });

    it('validasi jam operasional dan nomor WhatsApp', async () => {
      const cases = [
        { operatingHours: [{ day: 'mon', isClosed: false }] }, // buka tanpa jam
        { operatingHours: [{ day: 'mon', open: '8:00', close: '22:00', isClosed: false }] },
        {
          operatingHours: [
            { day: 'mon', open: '08:00', close: '22:00' },
            { day: 'mon', open: '08:00', close: '22:00' },
          ],
        },
        { operatingHours: [{ day: 'xyz', open: '08:00', close: '22:00' }] },
        { whatsappNumber: '0812-abc' },
        { name: '' },
      ];
      for (const overrides of cases) {
        const res = await admin.put(api('/admin/business-info')).send(body(overrides));
        assert.equal(res.status, 400, JSON.stringify(overrides));
      }
    });
  });

  describe('Upload gambar', () => {
    const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);

    it('upload JPG berhasil dan file dapat diakses lewat /uploads', async () => {
      const res = await admin
        .post(api('/admin/uploads'))
        .attach('image', jpeg, { filename: 'foto saya.jpg', contentType: 'image/jpeg' });
      assert.equal(res.status, 201);
      assert.match(res.body.data.url, /^\/uploads\/[0-9a-f-]+\.jpg$/);

      const file = await request(app).get(res.body.data.url);
      assert.equal(file.status, 200);
      fs.rmSync(path.join(process.cwd(), res.body.data.url), { force: true });
    });

    it('menolak tipe selain JPG/PNG/WebP, tanpa file, dan file terlalu besar', async () => {
      const gif = await admin
        .post(api('/admin/uploads'))
        .attach('image', Buffer.from('GIF89a'), { filename: 'a.gif', contentType: 'image/gif' });
      assert.equal(gif.status, 400);
      assert.equal((await admin.post(api('/admin/uploads'))).status, 400);

      const big = Buffer.alloc(3 * 1024 * 1024, 1);
      const tooBig = await admin
        .post(api('/admin/uploads'))
        .attach('image', big, { filename: 'b.jpg', contentType: 'image/jpeg' });
      assert.equal(tooBig.status, 400);
      assert.match(tooBig.body.error.message, /maksimal/);
    });
  });
});
