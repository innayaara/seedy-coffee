import { api } from '@/lib/apiClient';
import type { BusinessInfo } from './types';

export const getBusinessInfo = () => api.get<BusinessInfo>('/business-info');
