import './setup.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertTransition,
  canTransition,
  nextStatuses,
} from '../src/modules/orders/orderStatus.js';

describe('orderStatus', () => {
  it('alur normal pending -> processing -> ready -> completed', () => {
    assert.ok(canTransition('pending', 'processing'));
    assert.ok(canTransition('processing', 'ready'));
    assert.ok(canTransition('ready', 'completed'));
  });

  it('pending dan processing bisa dibatalkan, ready tidak', () => {
    assert.ok(canTransition('pending', 'cancelled'));
    assert.ok(canTransition('processing', 'cancelled'));
    assert.equal(canTransition('ready', 'cancelled'), false);
  });

  it('status akhir tidak bisa diubah lagi', () => {
    assert.deepEqual(nextStatuses('completed'), []);
    assert.deepEqual(nextStatuses('cancelled'), []);
  });

  it('assertTransition melempar 409 INVALID_STATUS_TRANSITION untuk loncat status', () => {
    assert.throws(
      () => assertTransition('pending', 'completed'),
      (err) => err.statusCode === 409 && err.code === 'INVALID_STATUS_TRANSITION',
    );
  });
});
