import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createPromotion, deletePromotion, getAdminPromotions, updatePromotion } from './api';
import type { PromotionInput } from './api';

export const useAdminPromotions = () =>
  useQuery({ queryKey: ['admin', 'promotions'] as const, queryFn: getAdminPromotions });

function useInvalidatePromotions() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'promotions'] }),
      queryClient.invalidateQueries({ queryKey: ['promotions'] }),
    ]);
}

export const useSavePromotion = () => {
  const invalidate = useInvalidatePromotions();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: PromotionInput }) =>
      id ? updatePromotion(id, input) : createPromotion(input),
    onSuccess: invalidate,
  });
};

export const useDeletePromotion = () => {
  const invalidate = useInvalidatePromotions();
  return useMutation({ mutationFn: deletePromotion, onSuccess: invalidate });
};
