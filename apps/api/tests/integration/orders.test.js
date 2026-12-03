import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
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

const dbReady = await connectTestDb();

describe('Pesanan (MySQL)', { skip: !dbReady && 'MySQL tidak tersedia' }, () => {
  let categoryId;
  let kopi;
  let roti;
  let staff;

  before(async () => {
    await resetData();
  });
  after(async () => {
    await resetData();
    await db.destroy();
  });
  beforeEach(async () => {
    await db('order_items').del();
    await db('orders').del();
    await db('menus').del();
    await db('categories').del();
    await db('users').del();
    categoryId = await createCategory('Coffee');
    kopi = await createMenu({ categoryId, name: 'Kopi Uji', price: 20000 });
    roti = await createMenu({ categoryId, name: 'Roti Uji', price: 15000 });
    staff = (await loginAs('staff')).agent;
  });

  const newOrder = (overrides = {}) => ({
    customerName: 'Rani',
    customerPhone: '081234567890',
    orderType: 'dine_in',
    tableNumber: '12',
    notes: 'tolong cepat',
    items: [
      { menuId: kopi, quantity: 2, notes: 'less sugar' },
      { menuId: roti, quantity: 1 },
    ],
    ...overrides,
  });

  describe('POST /orders', () => {
    it('membuat pesanan; total dihitung dari harga database', async () => {
      const res = await request(app)
        .post(api('/orders'))
        // harga dari klien harus diabaikan
        .send(
          newOrder({
            items: [
              { menuId: kopi, quantity: 2, price: 1 },
              { menuId: roti, quantity: 1 },
            ],
          }),
        );

      assert.equal(res.status, 201);
      const order = res.body.data;
      assert.match(order.orderCode, /^SDY-[A-Z0-9]{6}$/);
      assert.equal(order.status, 'pending');
      assert.equal(order.totalAmount, 2 * 20000 + 15000);
      assert.equal(order.items.length, 2);
      assert.deepEqual(
        order.items.map((i) => [i.menuName, i.unitPrice, i.quantity, i.subtotal]),
        [
          ['Kopi Uji', 20000, 2, 40000],
          ['Roti Uji', 15000, 1, 15000],
        ],
      );
    });

    it('tampilan publik tidak membocorkan nomor HP maupun id internal', async () => {
      const res = await request(app).post(api('/orders')).send(newOrder());
      assert.equal(res.body.data.customerPhone, undefined);
      assert.equal(res.body.data.id, undefined);
      assert.equal(res.body.data.handledBy, undefined);
    });

    it('menggabungkan baris menu yang sama', async () => {
      const res = await request(app)
        .post(api('/orders'))
        .send(
          newOrder({
            items: [
              { menuId: kopi, quantity: 1, notes: 'panas' },
              { menuId: kopi, quantity: 2, notes: 'less sugar' },
            ],
          }),
        );
      assert.equal(res.status, 201);
      assert.equal(res.body.data.items.length, 1);
      assert.equal(res.body.data.items[0].quantity, 3);
      assert.equal(res.body.data.items[0].notes, 'panas; less sugar');
      assert.equal(res.body.data.totalAmount, 60000);
    });

    it('menolak menu yang tidak tersedia, sudah dihapus, atau tidak ada (409 MENU_UNAVAILABLE)', async () => {
      const habis = await createMenu({
        categoryId,
        name: 'Habis',
        price: 5000,
        isAvailable: false,
      });
      const dihapus = await createMenu({
        categoryId,
        name: 'Dihapus',
        price: 5000,
        deletedAt: new Date(),
      });

      for (const menuId of [habis, dihapus, 999999]) {
        const res = await request(app)
          .post(api('/orders'))
          .send(newOrder({ items: [{ menuId, quantity: 1 }] }));
        assert.equal(res.status, 409, `menu ${menuId}`);
        assert.equal(res.body.error.code, 'MENU_UNAVAILABLE');
        assert.equal(res.body.error.details[0].field, 'items[0].menuId');
      }
      assert.equal(
        (await db('orders').count({ n: '*' }).first()).n,
        0,
        'tidak ada order tersimpan',
      );
    });

    it('dine_in wajib nomor meja; takeaway mengabaikan nomor meja', async () => {
      const bad = await request(app)
        .post(api('/orders'))
        .send(newOrder({ tableNumber: undefined }));
      assert.equal(bad.status, 400);
      assert.ok(bad.body.error.details.some((d) => d.field === 'tableNumber'));

      const ok = await request(app)
        .post(api('/orders'))
        .send(newOrder({ orderType: 'takeaway', tableNumber: '5' }));
      assert.equal(ok.status, 201);
      assert.equal(ok.body.data.tableNumber, null);
    });

    it('validasi dasar: keranjang kosong, jumlah 0, nama terlalu pendek', async () => {
      for (const body of [
        newOrder({ items: [] }),
        newOrder({ items: [{ menuId: kopi, quantity: 0 }] }),
        newOrder({ customerName: 'a' }),
      ]) {
        const res = await request(app).post(api('/orders')).send(body);
        assert.equal(res.status, 400);
        assert.equal(res.body.error.code, 'VALIDATION_ERROR');
      }
    });

    it('perubahan harga menu sesudahnya tidak mengubah pesanan lama (snapshot)', async () => {
      const created = await request(app).post(api('/orders')).send(newOrder());
      await db('menus').where({ id: kopi }).update({ price: 99999, name: 'Nama Baru' });

      const res = await request(app).get(api(`/orders/${created.body.data.orderCode}`));
      assert.equal(res.body.data.totalAmount, 55000);
      assert.equal(res.body.data.items[0].menuName, 'Kopi Uji');
      assert.equal(res.body.data.items[0].unitPrice, 20000);
    });
  });

  describe('GET /orders/:orderCode', () => {
    it('melacak pesanan, dan 404 untuk kode yang tidak ada', async () => {
      const created = await request(app).post(api('/orders')).send(newOrder());
      const found = await request(app).get(api(`/orders/${created.body.data.orderCode}`));
      assert.equal(found.status, 200);
      assert.equal(found.body.data.status, 'pending');

      const missing = await request(app).get(api('/orders/SDY-AAAAAA'));
      assert.equal(missing.status, 404);
      assert.equal(missing.body.error.code, 'NOT_FOUND');
    });
  });

  describe('Dashboard', () => {
    const place = async (overrides) =>
      (await request(app).post(api('/orders')).send(newOrder(overrides))).body.data;

    it('wajib login; hanya staff/admin', async () => {
      assert.equal((await request(app).get(api('/dashboard/orders'))).status, 401);
    });

    it('daftar memuat item dan data pelanggan, dengan paginasi', async () => {
      await place({ customerName: 'Satu' });
      await place({ customerName: 'Dua' });
      await place({ customerName: 'Tiga' });

      const res = await staff.get(api('/dashboard/orders?limit=2&page=1'));
      assert.equal(res.status, 200);
      assert.equal(res.body.data.length, 2);
      assert.deepEqual(res.body.meta, { page: 1, limit: 2, total: 3 });
      assert.equal(res.body.data[0].customerName, 'Tiga'); // terbaru dulu
      assert.equal(res.body.data[0].customerPhone, '081234567890');
      assert.equal(res.body.data[0].items.length, 2);
      assert.equal(typeof res.body.data[0].id, 'number');

      const page2 = await staff.get(api('/dashboard/orders?limit=2&page=2'));
      assert.equal(page2.body.data.length, 1);
    });

    it('sort=oldest mengurutkan antrean dari yang terlama', async () => {
      await place({ customerName: 'Pertama' });
      await place({ customerName: 'Kedua' });
      const res = await staff.get(api('/dashboard/orders?sort=oldest'));
      assert.deepEqual(
        res.body.data.map((o) => o.customerName),
        ['Pertama', 'Kedua'],
      );
    });

    it('filter status dan pencarian (kode atau nama)', async () => {
      const a = await place({ customerName: 'Budi Santoso' });
      await place({ customerName: 'Citra' });
      const id = (await staff.get(api('/dashboard/orders?search=Budi'))).body.data[0].id;
      await staff.patch(api(`/dashboard/orders/${id}/status`)).send({ status: 'processing' });

      const processing = await staff.get(api('/dashboard/orders?status=processing'));
      assert.equal(processing.body.data.length, 1);
      assert.equal(processing.body.data[0].customerName, 'Budi Santoso');

      const byCode = await staff.get(api(`/dashboard/orders?search=${a.orderCode}`));
      assert.equal(byCode.body.data.length, 1);
      assert.equal((await staff.get(api('/dashboard/orders?search=tidakada'))).body.data.length, 0);
    });

    it('filter tanggal memakai zona waktu usaha dan inklusif', async () => {
      await place();
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(
        new Date(),
      );
      const yesterday = new Date(Date.now() - 86_400_000 + 8 * 3_600_000)
        .toISOString()
        .slice(0, 10);

      const inRange = await staff.get(api(`/dashboard/orders?dateFrom=${today}&dateTo=${today}`));
      assert.equal(inRange.body.data.length, 1);
      const before = await staff.get(api(`/dashboard/orders?dateTo=${yesterday}`));
      assert.equal(before.body.data.length, 0);
      const bad = await staff.get(api('/dashboard/orders?dateFrom=kemarin'));
      assert.equal(bad.status, 400);
    });

    it('summary menghitung pesanan aktif per status', async () => {
      await place();
      await place();
      const id = (await staff.get(api('/dashboard/orders'))).body.data[0].id;
      await staff.patch(api(`/dashboard/orders/${id}/status`)).send({ status: 'processing' });

      const res = await staff.get(api('/dashboard/orders/summary'));
      assert.deepEqual(res.body.data, { pending: 1, processing: 1, ready: 0 });
    });

    it('detail pesanan, 404 jika tidak ada', async () => {
      await place();
      const id = (await staff.get(api('/dashboard/orders'))).body.data[0].id;
      const res = await staff.get(api(`/dashboard/orders/${id}`));
      assert.equal(res.status, 200);
      assert.equal(res.body.data.items.length, 2);
      assert.equal((await staff.get(api('/dashboard/orders/999999'))).status, 404);
    });

    describe('PATCH /dashboard/orders/:id/status', () => {
      const setup = async () => {
        await place();
        return (await staff.get(api('/dashboard/orders'))).body.data[0].id;
      };
      const patch = (id, status) =>
        staff.patch(api(`/dashboard/orders/${id}/status`)).send({ status });

      it('alur normal pending → processing → ready → completed, mencatat staf penangan', async () => {
        const id = await setup();
        const first = await patch(id, 'processing');
        assert.equal(first.status, 200);
        assert.equal(first.body.data.status, 'processing');
        assert.ok(first.body.data.handledBy > 0);
        assert.match(first.body.data.handledByName, /staff/);

        assert.equal((await patch(id, 'ready')).body.data.status, 'ready');
        assert.equal((await patch(id, 'completed')).body.data.status, 'completed');
      });

      it('menolak loncat status dan perubahan dari status akhir (409)', async () => {
        const id = await setup();
        const jump = await patch(id, 'completed');
        assert.equal(jump.status, 409);
        assert.equal(jump.body.error.code, 'INVALID_STATUS_TRANSITION');

        await patch(id, 'cancelled');
        const again = await patch(id, 'processing');
        assert.equal(again.status, 409);
      });

      it('ready tidak bisa dibatalkan', async () => {
        const id = await setup();
        await patch(id, 'processing');
        await patch(id, 'ready');
        assert.equal((await patch(id, 'cancelled')).status, 409);
      });

      it('status tidak dikenal → 400, pesanan tidak ada → 404', async () => {
        const id = await setup();
        assert.equal((await patch(id, 'selesai')).status, 400);
        assert.equal((await patch(999999, 'processing')).status, 404);
      });

      it('dua staf mengubah bersamaan: tepat satu yang menang', async () => {
        const id = await setup();
        const other = (await loginAs('staff')).agent;
        const results = await Promise.all([
          staff.patch(api(`/dashboard/orders/${id}/status`)).send({ status: 'processing' }),
          other.patch(api(`/dashboard/orders/${id}/status`)).send({ status: 'cancelled' }),
        ]);
        const codes = results.map((r) => r.status).sort();
        assert.deepEqual(codes, [200, 409]);
      });
    });
  });
});
