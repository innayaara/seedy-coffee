import ErrorState from '@/components/feedback/ErrorState';
import Skeleton from '@/components/feedback/Skeleton';
import { formatDate } from '@/lib/formatDate';
import { usePromotions } from '../hooks';

/** Menampilkan promo aktif. Jika tidak ada promo, bagian ini disembunyikan. */
export default function PromoSection() {
  const { data, isPending, isError, error, refetch } = usePromotions();

  if (isPending) return <Skeleton className="h-32" />;
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (data.length === 0) return null;

  return (
    <section aria-labelledby="promo-heading">
      <h2 id="promo-heading" className="mb-3 text-lg font-semibold">
        Promo
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {data.map((promo) => (
          <li
            key={promo.id}
            className="overflow-hidden rounded-xl border border-brand-500/20 bg-white"
          >
            {promo.bannerUrl && (
              <img
                src={promo.bannerUrl}
                alt={promo.title}
                loading="lazy"
                className="w-full object-cover"
              />
            )}
            <div className="p-4">
              <h3 className="font-medium">{promo.title}</h3>
              {promo.description && (
                <p className="mt-1 text-sm text-brand-600">{promo.description}</p>
              )}
              <p className="mt-2 text-xs text-brand-500">
                Berlaku {formatDate(promo.startDate)} – {formatDate(promo.endDate)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
