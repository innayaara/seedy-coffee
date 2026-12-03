import { api } from '@/lib/apiClient';
import type { Menu } from '@/features/menu/types';

export interface AdminMenuInput {
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
}

export interface AdminMenuParams {
  categoryId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export const getAdminMenus = (params: AdminMenuParams = {}) =>
  api.getList<Menu>('/admin/menus', { ...params });

export const createMenu = (input: AdminMenuInput) => api.post<Menu>('/admin/menus', input);

export const updateMenu = (id: number, input: AdminMenuInput) =>
  api.put<Menu>(`/admin/menus/${id}`, input);

export const setMenuAvailability = (id: number, isAvailable: boolean) =>
  api.patch<Menu>(`/admin/menus/${id}/availability`, { isAvailable });

export const deleteMenu = (id: number) => api.delete(`/admin/menus/${id}`);
