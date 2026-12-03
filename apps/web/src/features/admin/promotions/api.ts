import { api } from '@/lib/apiClient';
import type { Promotion } from '@/features/promotions/types';

export interface AdminPromotion extends Promotion {
  isActive: boolean;
}

export interface PromotionInput {
  title: string;
  description?: string;
  bannerUrl?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  isActive: boolean;
}

export const getAdminPromotions = () => api.get<AdminPromotion[]>('/admin/promotions');

export const createPromotion = (input: PromotionInput) =>
  api.post<AdminPromotion>('/admin/promotions', input);

export const updatePromotion = (id: number, input: PromotionInput) =>
  api.put<AdminPromotion>(`/admin/promotions/${id}`, input);

export const deletePromotion = (id: number) => api.delete(`/admin/promotions/${id}`);
