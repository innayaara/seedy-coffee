import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, api } from './apiClient';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

afterEach(() => vi.unstubAllGlobals());

describe('apiClient', () => {
  it('membuka envelope sukses dan mengirim cookie (credentials: include)', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ success: true, data: { id: 1 } }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(api.get<{ id: number }>('/menus/1')).resolves.toEqual({ id: 1 });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/v1/menus/1');
    expect(init.credentials).toBe('include');
  });

  it('menyusun query string dan mengabaikan nilai kosong', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse({ success: true, data: [], meta: { page: 2, limit: 10, total: 25 } }),
      );
    vi.stubGlobal('fetch', fetchMock);

    const result = await api.getList('/menus', {
      page: 2,
      limit: 10,
      search: '',
      categoryId: undefined,
    });
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/menus?page=2&limit=10');
    expect(result.meta).toEqual({ page: 2, limit: 10, total: 25 });
  });

  it('mengirim JSON pada POST, dan FormData tanpa Content-Type manual', async () => {
    // Response hanya bisa dibaca sekali, jadi buat baru di setiap panggilan
    const fetchMock = vi
      .fn()
      .mockImplementation(() => Promise.resolve(jsonResponse({ success: true, data: null })));
    vi.stubGlobal('fetch', fetchMock);

    await api.post('/orders', { a: 1 });
    expect(fetchMock.mock.calls[0][1].headers).toEqual({ 'Content-Type': 'application/json' });
    expect(fetchMock.mock.calls[0][1].body).toBe('{"a":1}');

    const form = new FormData();
    form.append('image', new Blob(['x']), 'a.jpg');
    await api.upload('/admin/uploads', form);
    expect(fetchMock.mock.calls[1][1].headers).toBeUndefined();
    expect(fetchMock.mock.calls[1][1].body).toBe(form);
  });

  it('error API dilempar sebagai ApiError lengkap dengan kode dan details', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        jsonResponse(
          {
            success: false,
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Tidak valid',
              details: [{ field: 'name', message: 'wajib' }],
            },
          },
          400,
        ),
      ),
    );
    await expect(api.post('/x', {})).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'VALIDATION_ERROR',
      details: [{ field: 'name', message: 'wajib' }],
    });
  });

  it('respons non-JSON (mis. 502 dari proxy) menjadi INTERNAL_ERROR, bukan crash', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('<html>Bad Gateway</html>', { status: 502 })),
    );
    await expect(api.get('/menus')).rejects.toMatchObject({ status: 502, code: 'INTERNAL_ERROR' });
  });

  it('gagal jaringan menjadi NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const error = await api.get('/menus').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });
});
