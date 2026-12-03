import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getCategories, getMenu, getMenus } from './api';
import type { MenuListParams } from './types';

export const menuKeys = {
  all: ['menus'] as const,
  list: (params: MenuListParams) => ['menus', 'list', params] as const,
  detail: (id: number) => ['menus', 'detail', id] as const,
  categories: ['categories'] as const,
};

export const useCategories = () =>
  useQuery({ queryKey: menuKeys.categories, queryFn: getCategories, staleTime: 5 * 60 * 1000 });

export const useMenus = (params: MenuListParams = {}) =>
  useQuery({
    queryKey: menuKeys.list(params),
    queryFn: () => getMenus(params),
    placeholderData: keepPreviousData, // daftar lama tetap tampil saat filter berganti
  });

export const useMenu = (id: number) =>
  useQuery({
    queryKey: menuKeys.detail(id),
    queryFn: () => getMenu(id),
    enabled: Number.isInteger(id) && id > 0,
  });
