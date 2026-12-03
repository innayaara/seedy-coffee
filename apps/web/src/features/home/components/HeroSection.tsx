import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import LinkButton from '@/components/ui/LinkButton';
import SmartImage from '@/components/ui/SmartImage';
import { SITE } from '@/content/siteContent';
import { usePromotions } from '@/features/promotions/hooks';
import { SITE_IMAGES } from '@/lib/assets';
import { formatDate } from '@/lib/formatDate';

interface Slide {
  id: string;
  eyebrow: string;
  title: [string, string?];
  description: string;
  primary: { label: string; to: string };
  secondary?: { label: string; to: string };
  image: string | null;
  caption: string;
  captionSource: string;
  showStats: boolean;
}

const MAX_PROMO_SLIDES = 2;

/**
 * Hero berpindah-pindah: slide pertama adalah profil merek (teks statis dari siteContent),
 * slide berikutnya dibentuk otomatis dari promo aktif di database.
 */
export default function HeroSection() {
  const { data: promos } = usePromotions();
  const [index, setIndex] = useState(0);

  const brandSlide: Slide = {
    id: 'brand',
    eyebrow: SITE.hero.eyebrow,
    title: [SITE.hero.titleLine1, SITE.hero.titleLine2],
    description: SITE.hero.description,
    primary: { label: SITE.hero.primaryCta, to: PATHS.menu },
    secondary: { label: SITE.hero.secondaryCta, to: `${PATHS.home}#tentang` },
    image: SITE_IMAGES.hero,
    caption: SITE.hero.caption,
    captionSource: SITE.hero.captionSource,
    showStats: true,
  };

  const promoSlides: Slide[] = (promos ?? []).slice(0, MAX_PROMO_SLIDES).map((promo) => ({
    id: `promo-${promo.id}`,
    eyebrow: SITE.promo.chip,
    title: [promo.title],
    description: promo.description ?? '',
    primary: { label: 'Lihat Menu', to: PATHS.menu },
    secondary: { label: 'Detail Promo', to: `${PATHS.home}#promosi` },
    image: promo.bannerUrl ?? SITE_IMAGES.hero,
    caption: `Berlaku hingga ${formatDate(promo.endDate)}`,
    captionSource: SITE.hero.captionSource,
    showStats: false,
  }));

  const slides = [brandSlide, ...promoSlides];
  const current = slides[Math.min(index, slides.length - 1)];
  const go = (delta: number) => setIndex((i) => (i + delta + slides.length) % slides.length);

  return (
    <section aria-label="Sorotan" className="pt-6 sm:pt-8">
      <Container>
        <div className="rounded-[2rem] bg-sand/80 px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <MotionConfig reducedMotion="user">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14"
              >
                <div>
                  <p className="eyebrow flex items-center gap-3">
                    <span aria-hidden="true" className="h-px w-8 bg-caramel" />
                    {current.eyebrow}
                  </p>
                  <h1 className="mt-5 text-[2.6rem] leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-[3.4rem]">
                    {current.title[0]}
                    {current.title[1] && (
                      <>
                        <br />
                        <em className="font-medium italic">{current.title[1]}</em>
                      </>
                    )}
                  </h1>
                  {current.description && (
                    <p className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-cocoa">
                      {current.description}
                    </p>
                  )}

                  <div className="mt-8 flex flex-wrap gap-3">
                    <LinkButton to={current.primary.to} size="lg">
                      {current.primary.label} <ArrowRight className="size-4" />
                    </LinkButton>
                    {current.secondary && (
                      <LinkButton to={current.secondary.to} variant="secondary" size="lg">
                        <PlayCircle className="size-4" /> {current.secondary.label}
                      </LinkButton>
                    )}
                  </div>

                  {current.showStats && SITE.hero.stats.length > 0 && (
                    <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-espresso/10 pt-6">
                      {SITE.hero.stats.map((stat) => (
                        <div key={stat.label}>
                          <dt className="sr-only">{stat.label}</dt>
                          <dd className="font-serif text-2xl font-semibold">{stat.value}</dd>
                          <p className="mt-0.5 text-[0.6rem] tracking-[0.16em] text-cocoa uppercase">
                            {stat.label}
                          </p>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>

                <figure className="relative overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(42,28,21,0.6)]">
                  <SmartImage
                    src={current.image}
                    alt={current.caption}
                    loading="eager"
                    placeholderLabel={current.id === 'brand' ? 'hero-main.jpg' : undefined}
                    className="aspect-[4/3] w-full"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-espresso/85 via-espresso/40 to-transparent px-6 pt-16 pb-5 text-cream">
                    <p className="font-serif text-sm italic sm:text-base">“{current.caption}”</p>
                    <p className="mt-1.5 text-[0.6rem] tracking-[0.2em] uppercase opacity-80">
                      {current.captionSource}
                    </p>
                  </figcaption>
                </figure>
              </motion.div>
            </AnimatePresence>
          </MotionConfig>

          {slides.length > 1 && (
            <div className="mt-10 flex items-center justify-between">
              <div className="flex gap-2" role="tablist" aria-label="Pilih slide">
                {slides.map((slide, i) => (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={i === index}
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-all ${i === index ? 'w-8 bg-espresso' : 'w-2 bg-espresso/25'}`}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Slide sebelumnya"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Slide berikutnya"
                  className="inline-flex size-9 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
