import { SITE } from '@/content/siteContent';
import { summarizeDailyHours } from '@/lib/businessHours';
import { useBusinessInfo } from '@/features/business/hooks';

/** Bar tipis di paling atas. Jam buka diambil dari data usaha (jika sudah diisi admin). */
export default function AnnouncementBar() {
  const { data: info } = useBusinessInfo();
  const hours = summarizeDailyHours(info?.operatingHours);

  const parts = [SITE.brand.locationLabel, hours, SITE.announcementTail].filter(
    Boolean,
  ) as string[];

  return (
    <div className="bg-espresso px-4 py-2 text-center text-[0.65rem] tracking-[0.12em] text-cream/90 uppercase">
      {parts.join('  •  ')}
    </div>
  );
}
