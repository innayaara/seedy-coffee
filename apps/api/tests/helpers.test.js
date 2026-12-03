import './setup.js';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { postProcessResponse, wrapIdentifier } from '../src/config/caseMappers.js';
import { buildWhatsAppUrl } from '../src/modules/chatbot/chatContext.service.js';
import { parsePagination } from '../src/utils/pagination.js';

describe('caseMappers', () => {
  it('wrapIdentifier: camelCase -> snake_case, tanda * dibiarkan', () => {
    const impl = (v) => `\`${v}\``;
    assert.equal(wrapIdentifier('categoryId', impl), '`category_id`');
    assert.equal(wrapIdentifier('*', impl), '`*`');
  });

  it('postProcessResponse: snake_case -> camelCase pada baris dan array baris', () => {
    assert.deepEqual(postProcessResponse([{ category_id: 1, is_available: 1 }]), [
      { categoryId: 1, isAvailable: 1 },
    ]);
    assert.deepEqual(postProcessResponse([5]), [5]); // hasil insert (id)
  });
});

describe('buildWhatsAppUrl', () => {
  it('menormalkan nomor lokal ke format internasional', () => {
    assert.equal(buildWhatsAppUrl('0812-3456-789'), 'https://wa.me/628123456789');
    assert.equal(buildWhatsAppUrl('628123456789'), 'https://wa.me/628123456789');
    assert.equal(buildWhatsAppUrl(null), null);
  });
});

describe('parsePagination', () => {
  it('memberi default dan membatasi limit', () => {
    assert.deepEqual(parsePagination({}), { page: 1, limit: 20, offset: 0 });
    assert.equal(parsePagination({ page: 3, limit: 500 }).limit, 100);
    assert.equal(parsePagination({ page: 3, limit: 10 }).offset, 20);
  });
});
