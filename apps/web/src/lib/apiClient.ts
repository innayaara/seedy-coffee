import type {
  ApiErrorBody,
  ApiErrorDetail,
  ApiSuccess,
  PaginatedResult,
  PaginationMeta,
} from '@/types/api';

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '/api/v1').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorDetail[];

  constructor(status: number, code: string, message: string, details: ApiErrorDetail[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

type QueryValue = string | number | boolean | null | undefined;
type QueryParams = Record<string, QueryValue>;

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  params?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
}

function buildUrl(path: string, params?: QueryParams): string {
  const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  if (!params) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseJson<T>(response: Response): Promise<ApiSuccess<T> | ApiErrorBody | null> {
  try {
    return (await response.json()) as ApiSuccess<T> | ApiErrorBody;
  } catch {
    return null; // body kosong atau bukan JSON (mis. error dari proxy)
  }
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiSuccess<T>> {
  const { method = 'GET', params, body, signal } = options;

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      credentials: 'include', // kirim cookie JWT untuk dashboard
      // FormData: biarkan browser mengisi Content-Type (multipart + boundary)
      headers:
        body !== undefined && !(body instanceof FormData)
          ? { 'Content-Type': 'application/json' }
          : undefined,
      body: body === undefined ? undefined : body instanceof FormData ? body : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'NETWORK_ERROR', 'Tidak dapat terhubung ke server');
  }

  const payload = await parseJson<T>(response);

  if (!response.ok || !payload || payload.success !== true) {
    const err = payload && payload.success === false ? payload.error : undefined;
    throw new ApiError(
      response.status,
      err?.code ?? 'INTERNAL_ERROR',
      err?.message ?? 'Terjadi kesalahan pada server',
      err?.details ?? [],
    );
  }

  return payload;
}

export const api = {
  /** GET yang mengembalikan `data` saja. */
  async get<T>(path: string, params?: QueryParams, signal?: AbortSignal): Promise<T> {
    return (await request<T>(path, { params, signal })).data;
  },

  /** GET daftar dengan pagination: mengembalikan `{ items, meta }`. */
  async getList<T>(
    path: string,
    params?: QueryParams,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<T>> {
    const res = await request<T[]>(path, { params, signal });
    const meta: PaginationMeta = res.meta ?? {
      page: 1,
      limit: res.data.length,
      total: res.data.length,
    };
    return { items: res.data, meta };
  },

  async post<T>(path: string, body?: unknown): Promise<T> {
    return (await request<T>(path, { method: 'POST', body })).data;
  },

  /** Upload multipart, mis. gambar menu/banner. */
  async upload<T>(path: string, formData: FormData): Promise<T> {
    return (await request<T>(path, { method: 'POST', body: formData })).data;
  },

  async put<T>(path: string, body?: unknown): Promise<T> {
    return (await request<T>(path, { method: 'PUT', body })).data;
  },

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return (await request<T>(path, { method: 'PATCH', body })).data;
  },

  async delete<T = null>(path: string): Promise<T> {
    return (await request<T>(path, { method: 'DELETE' })).data;
  },
};
