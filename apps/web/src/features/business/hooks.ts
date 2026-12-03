import { useQuery } from '@tanstack/react-query';
import { ApiError } from '@/lib/apiClient';
import { getBusinessInfo } from './api';
import type { BusinessInfo } from './types';

export const businessKeys = { info: ['business-info'] as const };

/** Info usaha publik. Mengembalikan `null` (bukan error) jika admin belum mengisinya. */
export const useBusinessInfo = () =>
  useQuery({
    queryKey: businessKeys.info,
    queryFn: async (): Promise<BusinessInfo | null> => {
      try {
        return await getBusinessInfo();
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) return null;
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000,
  });

/** Nomor WhatsApp -> tautan wa.me. */
export function whatsappUrl(number: string | null | undefined): string | null {
  const digits = (number ?? '').replace(/\D/g, '');
  if (!digits) return null;
  return `https://wa.me/${digits.startsWith('0') ? `62${digits.slice(1)}` : digits}`;
}
