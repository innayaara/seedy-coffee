import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createMenu, deleteMenu, getAdminMenus, setMenuAvailability, updateMenu } from './api';
import type { AdminMenuInput, AdminMenuParams } from './api';

export const useAdminMenus = (params: AdminMenuParams) =>
  useQuery({
    queryKey: ['admin', 'menus', params] as const,
    queryFn: () => getAdminMenus(params),
    placeholderData: keepPreviousData,
  });

/** Setelah menu berubah, daftar admin dan katalog publik harus dimuat ulang. */
function useInvalidateMenus() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'menus'] }),
      queryClient.invalidateQueries({ queryKey: ['menus'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] }),
    ]);
}

export const useSaveMenu = () => {
  const invalidate = useInvalidateMenus();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: AdminMenuInput }) =>
      id ? updateMenu(id, input) : createMenu(input),
    onSuccess: invalidate,
  });
};

export const useToggleMenuAvailability = () => {
  const invalidate = useInvalidateMenus();
  return useMutation({
    mutationFn: ({ id, isAvailable }: { id: number; isAvailable: boolean }) =>
      setMenuAvailability(id, isAvailable),
    onSuccess: invalidate,
  });
};

export const useDeleteMenu = () => {
  const invalidate = useInvalidateMenus();
  return useMutation({ mutationFn: deleteMenu, onSuccess: invalidate });
};
