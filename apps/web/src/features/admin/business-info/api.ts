import { api } from '@/lib/apiClient';
import type { BusinessInfo } from '@/features/business/types';

export type BusinessInfoInput = BusinessInfo;

export const updateBusinessInfo = (input: BusinessInfoInput) =>
  api.put<BusinessInfo>('/admin/business-info', input);
