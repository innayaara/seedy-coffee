import { useMutation, useQueryClient } from '@tanstack/react-query';
import { businessKeys } from '@/features/business/hooks';
import { updateBusinessInfo } from './api';

export const useUpdateBusinessInfo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBusinessInfo,
    onSuccess: (data) => queryClient.setQueryData(businessKeys.info, data),
  });
};
