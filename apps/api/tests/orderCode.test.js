import './setup.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { ORDER_CODE_PATTERN, generateOrderCode } from '../src/modules/orders/orderCode.js';

describe('generateOrderCode', () => {
  it('berformat SDY-XXXXXX tanpa karakter ambigu', () => {
    for (let i = 0; i < 200; i += 1) {
      const code = generateOrderCode();
      assert.match(code, ORDER_CODE_PATTERN);
      assert.doesNotMatch(code.slice(4), /[01OI]/);
    }
  });

  it('praktis unik', () => {
    const codes = new Set(Array.from({ length: 500 }, generateOrderCode));
    assert.ok(codes.size > 495);
  });
});
