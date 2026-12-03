import { useQuery } from '@tanstack/react-query';
import { getActivePromotions } from './api';

export const usePromotions = () =>
  useQuery({ queryKey: ['promotions', 'active'], queryFn: getActivePromotions });
