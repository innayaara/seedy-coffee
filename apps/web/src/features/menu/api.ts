import { api } from '@/lib/apiClient';
import type { Category, Menu, MenuListParams } from './types';

export const getCategories = () => api.get<Category[]>('/categories');

export const getMenus = (params: MenuListParams = {}) => api.getList<Menu>('/menus', { ...params });

export const getMenu = (id: number) => api.get<Menu>(`/menus/${id}`);
