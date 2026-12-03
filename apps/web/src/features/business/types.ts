import type { OperatingHour } from '@/lib/businessHours';

export interface BusinessInfo {
  name: string;
  description: string | null;
  address: string | null;
  mapsUrl: string | null;
  whatsappNumber: string | null; // format internasional tanpa plus, mis. 62xxxxxxxxxx
  instagramUrl: string | null;
  operatingHours: OperatingHour[] | null;
}
