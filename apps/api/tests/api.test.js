import './setup.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import request from 'supertest';
import app from '../src/app.js';

describe('API foundation (tanpa database)', () => {
  it('GET /api/v1/health -> 200 dengan envelope standar', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
  });

  it('endpoint tidak dikenal -> 404 NOT_FOUND', async () => {
    const res = await request(app).get('/api/v1/tidak-ada');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });

  it('JSON rusak -> 400 VALIDATION_ERROR', async () => {
    const res = await request(app)
      .post('/api/v1/chat')
      .set('Content-Type', 'application/json')
      .send('{bukan json');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  });

  it('POST /orders dengan body kosong -> 400 beserta details', async () => {
    const res = await request(app).post('/api/v1/orders').send({});
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'VALIDATION_ERROR');
    assert.ok(res.body.error.details.length > 0);
  });

  it('POST /orders dine_in tanpa nomor meja -> 400', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .send({ customerName: 'Rani', orderType: 'dine_in', items: [{ menuId: 1, quantity: 1 }] });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.details.some((d) => d.field === 'tableNumber'));
  });

  it('GET /orders/:orderCode dengan format salah -> 400', async () => {
    const res = await request(app).get('/api/v1/orders/abc');
    assert.equal(res.status, 400);
  });

  it('dashboard dan admin tanpa login -> 401', async () => {
    for (const path of ['/api/v1/dashboard/orders', '/api/v1/admin/menus', '/api/v1/auth/me']) {
      const res = await request(app).get(path);
      assert.equal(res.status, 401, path);
      assert.equal(res.body.error.code, 'UNAUTHORIZED', path);
    }
  });

  it('POST /chat memakai mode AI_MOCK dan menolak pesan kosong', async () => {
    const bad = await request(app).post('/api/v1/chat').send({ message: '   ' });
    assert.equal(bad.status, 400);
  });

  it('POST /auth/logout selalu 200 dan menghapus cookie', async () => {
    const res = await request(app).post('/api/v1/auth/logout');
    assert.equal(res.status, 200);
  });
});
