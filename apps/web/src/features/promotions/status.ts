export type PromoStatus = 'live' | 'scheduled' | 'ended' | 'inactive';

export const PROMO_STATUS_LABEL: Record<PromoStatus, string> = {
  live: 'Sedang tayang',
  scheduled: 'Terjadwal',
  ended: 'Berakhir',
  inactive: 'Nonaktif',
};

/** Status tayang promo. `today` berformat YYYY-MM-DD (zona waktu usaha); string ISO bisa dibandingkan langsung. */
export function getPromoStatus(
  promo: { isActive: boolean; startDate: string; endDate: string },
  today: string,
): PromoStatus {
  if (!promo.isActive) return 'inactive';
  if (today < promo.startDate) return 'scheduled';
  if (today > promo.endDate) return 'ended';
  return 'live';
}
