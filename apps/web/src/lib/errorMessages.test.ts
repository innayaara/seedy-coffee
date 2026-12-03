import { describe, expect, it } from 'vitest';
import { ApiError } from './apiClient';
import { getErrorMessage } from './errorMessages';

describe('getErrorMessage', () => {
  it('memetakan kode error ke pesan ramah', () => {
    expect(getErrorMessage(new ApiError(429, 'RATE_LIMITED', 'x'))).toMatch(/Terlalu banyak/);
    expect(getErrorMessage(new ApiError(0, 'NETWORK_ERROR', 'x'))).toMatch(/terhubung/);
  });
  it('menyertakan detail validasi pertama dari server', () => {
    const error = new ApiError(400, 'VALIDATION_ERROR', 'x', [
      { field: 'price', message: 'price maksimal 100000000' },
    ]);
    expect(getErrorMessage(error)).toContain('price maksimal 100000000');
  });
  it('kode yang tidak dikenal memakai pesan dari server (mis. CONFLICT)', () => {
    expect(getErrorMessage(new ApiError(409, 'CONFLICT', 'Nama kategori sudah dipakai'))).toBe(
      'Nama kategori sudah dipakai',
    );
  });
  it('error biasa dan nilai asing tidak membuat crash', () => {
    expect(getErrorMessage(new Error('boom'))).toBe('boom');
    expect(getErrorMessage(42)).toMatch(/tidak diketahui/);
  });
});
