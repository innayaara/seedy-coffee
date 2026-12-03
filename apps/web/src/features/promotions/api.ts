import { api } from '@/lib/apiClient';
import type { Promotion } from './types';

export const getActivePromotions = () => api.get<Promotion[]>('/promotions');
