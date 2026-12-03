import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import {
  api,
  app,
  connectTestDb,
  createCategory,
  createMenu,
  createUser,
  db,
  request,
  resetData,
} from './helpers.js';

const dbReady = await connectTestDb();

describe('Endpoint publik & auth (MySQL)', { skip: !dbReady && 'MySQL tidak tersedia' }, () => {
  after(async () => {
    await resetData();
    await db.destroy();
  });
  beforeEach(resetData);

  describe('Katalog', () => {
    it('hanya menu tersedia dari kategori aktif; filter dan paginasi', async () => {
      const coffee = await createCategory('Coffee', { sortOrder: 1 });
      const food = await createCategory('Makanan', { sortOrder: 2 });
      const hidden = await createCategory('Nonaktif', { isActive: false });
      await createMenu({ categoryId: coffee, name: 'Latte', price: 28000 });
      await createMenu({ categoryId: coffee, name: 'Mocha', price: 30000 });
      await createMenu({ categoryId: coffee, name: 'Habis', isAvailable: false });
      await createMenu({ categoryId: coffee, name: 'Dihapus', deletedAt: new Date() });
      await createMenu({ categoryId: food, name: 'Croissant', price: 32000 });
      await createMenu({ categoryId: hidden, name: 'Menu Kategori Nonaktif' });

      const all = await request(app).get(api('/menus'));
      assert.deepEqual(
        all.body.data.map((m) => m.name),
        ['Latte', 'Mocha', 'Croissant'],
      ); // urut kategori lalu nama
      assert.equal(all.body.meta.total, 3);
      assert.equal(all.body.data[0].categoryName, 'Coffee');
      assert.equal(all.body.data[0].isAvailable, true);

      assert.equal((await request(app).get(api(`/menus?categoryId=${food}`))).body.data.length, 1);
      assert.equal((await request(app).get(api('/menus?search=moc'))).body.data[0].name, 'Mocha');
      const page = await request(app).get(api('/menus?limit=2&page=2'));
      assert.equal(page.body.data.length, 1);
      assert.deepEqual(page.body.meta, { page: 2, limit: 2, total: 3 });

      const cats = await request(app).get(api('/categories'));
      assert.deepEqual(
        cats.body.data.map((c) => c.name),
        ['Coffee', 'Makanan'],
      );
    });

    it('pencarian dengan karakter wildcard SQL diperlakukan sebagai teks biasa', async () => {
      const categoryId = await createCategory();
      await createMenu({ categoryId, name: 'Latte' });
      assert.equal((await request(app).get(api('/menus?search=%25'))).body.data.length, 0);
      assert.equal((await request(app).get(api('/menus?search=_'))).body.data.length, 0);
    });

    it('detail menu: 404 jika tidak ada atau tidak tersedia, 400 untuk id tidak valid', async () => {
      const categoryId = await createCategory();
      const habis = await createMenu({ categoryId, isAvailable: false });
      assert.equal((await request(app).get(api(`/menus/${habis}`))).status, 404);
      assert.equal((await request(app).get(api('/menus/abc'))).status, 400);
    });
  });

  describe('Auth', () => {
    it('login sukses mengatur cookie httpOnly; /me dan logout', async () => {
      const user = await createUser({ role: 'admin' });
      const agent = request.agent(app);
      const login = await agent
        .post(api('/auth/login'))
        .send({ email: user.email.toUpperCase(), password: user.password });
      assert.equal(login.status, 200);
      assert.equal(login.body.data.user.role, 'admin');
      assert.equal(login.body.data.user.passwordHash, undefined);
      const cookie = login.headers['set-cookie'][0];
      assert.match(cookie, /HttpOnly/i);
      assert.match(cookie, /SameSite=Lax/i);

      assert.equal((await agent.get(api('/auth/me'))).body.data.user.id, user.id);
      await agent.post(api('/auth/logout')).expect(200);
      assert.equal((await agent.get(api('/auth/me'))).status, 401);
    });

    it('password salah, email tak terdaftar, dan akun nonaktif sama-sama 401 dengan pesan generik', async () => {
      const active = await createUser({ role: 'staff' });
      const inactive = await createUser({ role: 'staff', isActive: false });
      const cases = [
        { email: active.email, password: 'salah' },
        { email: 'tidakada@contoh.test', password: 'apa saja' },
        { email: inactive.email, password: inactive.password },
      ];
      const messages = new Set();
      for (const body of cases) {
        const res = await request(app).post(api('/auth/login')).send(body);
        assert.equal(res.status, 401);
        messages.add(res.body.error.message);
      }
      assert.equal(
        messages.size,
        1,
        'pesan error harus sama agar tidak membocorkan keberadaan akun',
      );
    });

    it('token milik akun yang kemudian dinonaktifkan ditolak di /auth/me', async () => {
      const user = await createUser({ role: 'staff' });
      const agent = request.agent(app);
      await agent
        .post(api('/auth/login'))
        .send({ email: user.email, password: user.password })
        .expect(200);
      await db('users').where({ id: user.id }).update({ isActive: false });
      assert.equal((await agent.get(api('/auth/me'))).status, 401);
    });
  });
});
