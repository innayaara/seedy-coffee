import { api } from '@/lib/apiClient';
import type { Category } from '@/features/menu/types';

export interface AdminCategory extends Category {
  menuCount: number;
}

export interface CategoryInput {
  name: string;
  sortOrder: number;
  isActive: boolean;
}

export const getAdminCategories = () => api.get<AdminCategory[]>('/admin/categories');

export const createCategory = (input: CategoryInput) =>
  api.post<Category>('/admin/categories', input);

export const updateCategory = (id: number, input: CategoryInput) =>
  api.put<Category>(`/admin/categories/${id}`, input);

export const deleteCategory = (id: number) => api.delete(`/admin/categories/${id}`);
