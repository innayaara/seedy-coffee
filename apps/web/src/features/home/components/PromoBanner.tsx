import { ArrowRight } from 'lucide-react';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import ErrorState from '@/components/feedback/ErrorState';
import Skeleton from '@/components/feedback/Skeleton';
import LinkButton from '@/components/ui/LinkButton';
import SmartImage from '@/components/ui/SmartImage';
import { SITE } from '@/content/siteContent';
import { usePromotions } from '@/features/promotions/hooks';
import type { Promotion } from '@/features/promotions/types';
import { formatDate } from '@/lib/formatDate';

const MAX_EXTRA_PROMOS = 2;

function period(promo: Promotion) {
  return `Berlaku ${formatDate(promo.startDate)} – ${formatDate(promo.endDate)}`;
}

/** Banner promo. Isi sepenuhnya dari promo aktif di database; tanpa promo, tampil pesan netral. */
export default function PromoBanner() {
  const { data: promos, isPending, isError, error, refetch } = usePromotions();
  const [main, ...rest] = promos ?? [];

  return (
    <section id="promosi" className="mt-20 scroll-mt-24 bg-sand/60 py-12 sm:mt-28 sm:py-16">
      <Container>
        {isPending && <Skeleton className="h-64" />}
        {isError && <ErrorState error={error} onRetry={() => void refetch()} />}

        {!isPending && !isError && (
          <>
            <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-roast via-espresso to-roast-soft text-cream shadow-[0_30px_60px_-30px_rgba(42,28,21,0.7)]">
              <div className={main?.bannerUrl ? 'grid lg:grid-cols-[1.2fr_1fr]' : ''}>
                <div className="px-7 py-10 sm:px-12 sm:py-14">
                  <span className="inline-block rounded-md bg-cream/10 px-3 py-1.5 text-[0.62rem] tracking-[0.22em] uppercase">
                    {SITE.promo.chip}
                  </span>
                  <h2 className="mt-6 max-w-2xl text-3xl leading-tight font-semibold sm:text-4xl lg:text-[2.6rem]">
                    {main ? main.title : SITE.promo.emptyTitle}
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/75">
                    {main ? (main.description ?? '') : SITE.promo.emptyDescription}
                  </p>
                  {main && <p className="mt-3 text-xs text-cream/55">{period(main)}</p>}
                  <div className="mt-8">
                    <LinkButton to={PATHS.menu} variant="light" size="lg" className="uppercase">
                      {main ? 'Pesan Sekarang' : 'Lihat Menu'} <ArrowRight className="size-3.5" />
                    </LinkButton>
                  </div>
                </div>

                {main?.bannerUrl && (
                  <SmartImage
                    src={main.bannerUrl}
                    alt={main.title}
                    className="h-full min-h-64 w-full"
                  />
                )}
              </div>
            </div>

            {rest.length > 0 && (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {rest.slice(0, MAX_EXTRA_PROMOS).map((promo) => (
                  <li key={promo.id} className="flex gap-4 rounded-2xl bg-foam p-5">
                    {promo.bannerUrl && (
                      <SmartImage
                        src={promo.bannerUrl}
                        alt=""
                        className="size-20 shrink-0 rounded-xl"
                      />
                    )}
                    <div>
                      <h3 className="font-serif text-lg font-semibold">{promo.title}</h3>
                      {promo.description && (
                        <p className="mt-1 text-sm text-cocoa">{promo.description}</p>
                      )}
                      <p className="mt-2 text-xs text-cocoa/80">{period(promo)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </Container>
    </section>
  );
}
