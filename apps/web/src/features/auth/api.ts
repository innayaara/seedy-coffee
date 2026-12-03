import { ApiError, api } from '@/lib/apiClient';
import type { AuthUser, LoginInput } from './types';

export const login = async (input: LoginInput) =>
  (await api.post<{ user: AuthUser }>('/auth/login', input)).user;

export const logout = () => api.post<null>('/auth/logout');

/** Mengembalikan `null` jika belum login (401), bukan melempar error. */
export async function getMe(): Promise<AuthUser | null> {
  try {
    return (await api.get<{ user: AuthUser }>('/auth/me')).user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}
