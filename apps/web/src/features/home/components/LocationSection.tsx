import { ArrowUpRight, Clock, MapPin, Wifi } from 'lucide-react';
import Container from '@/components/layout/Container';
import SmartImage from '@/components/ui/SmartImage';
import { buttonClasses } from '@/components/ui/buttonStyles';
import { SITE } from '@/content/siteContent';
import { useBusinessInfo } from '@/features/business/hooks';
import { SITE_IMAGES } from '@/lib/assets';
import { formatHoursLines, getOpenStatus } from '@/lib/businessHours';

const MUTED = 'text-cocoa/70 italic';

/** Alamat, jam buka, dan tautan peta diambil dari info usaha (diisi admin). */
export default function LocationSection() {
  const { data: info } = useBusinessInfo();
  const { location } = SITE;
  const hoursLines = formatHoursLines(info?.operatingHours);
  const openStatus = getOpenStatus(info?.operatingHours);

  return (
    <section id="lokasi" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="eyebrow">{location.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">{location.title}</h2>
            <p className="mt-4 max-w-md text-[0.92rem] leading-relaxed text-cocoa">
              {location.description}
            </p>

            <dl className="mt-8 space-y-5 text-sm">
              <div className="flex gap-3.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-caramel" aria-hidden="true" />
                <div>
                  <dt className="font-semibold">Alamat:</dt>
                  <dd className={info?.address ? 'text-cocoa' : MUTED}>
                    {info?.address ?? 'Alamat belum diisi.'}
                  </dd>
                </div>
              </div>
              <div className="flex gap-3.5">
                <Clock className="mt-0.5 size-4 shrink-0 text-caramel" aria-hidden="true" />
                <div>
                  <dt className="font-semibold">Jam Buka:</dt>
                  {hoursLines.length > 0 ? (
                    hoursLines.map((line) => (
                      <dd key={line} className="text-cocoa">
                        {line}
                      </dd>
                    ))
                  ) : (
                    <dd className={MUTED}>Jam operasional belum diisi.</dd>
                  )}
                </div>
              </div>
              <div className="flex gap-3.5">
                <Wifi className="mt-0.5 size-4 shrink-0 text-caramel" aria-hidden="true" />
                <div>
                  <dt className="font-semibold">Fasilitas:</dt>
                  <dd className="text-cocoa">{location.facilities}</dd>
                </div>
              </div>
            </dl>

            {info?.mapsUrl && (
              <a
                href={info.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonClasses('primary', 'lg')} mt-9 uppercase`}
              >
                Petunjuk Arah (Google Maps) <ArrowUpRight className="size-4" />
              </a>
            )}
          </div>

          <figure className="relative overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(42,28,21,0.6)]">
            <SmartImage
              src={SITE_IMAGES.location}
              alt="Tampak depan Seedy Coffee"
              placeholderLabel="location-storefront.jpg"
              className="aspect-[16/11] w-full"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-espresso/85 to-transparent px-6 pt-16 pb-5 text-cream">
              <div>
                <p className="font-serif text-base font-semibold">{location.imageCaptionTitle}</p>
                <p className="text-xs opacity-80">{location.imageCaptionSubtitle}</p>
              </div>
              {openStatus !== 'unknown' && (
                <span className="shrink-0 rounded-full bg-cream/15 px-3 py-1 text-[0.65rem] backdrop-blur">
                  <span className={openStatus === 'open' ? 'text-emerald-300' : 'text-red-300'}>
                    ●
                  </span>{' '}
                  {openStatus === 'open' ? 'Buka Sekarang' : 'Sedang Tutup'}
                </span>
              )}
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  );
}
