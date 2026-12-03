import { Link } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import { SITE } from '@/content/siteContent';
import { useBusinessInfo, whatsappUrl } from '@/features/business/hooks';
import Container from './Container';

const linkClass = 'text-sm text-cream/75 transition-colors hover:text-cream';

export default function Footer() {
  const { data: info } = useBusinessInfo();
  const whatsapp = whatsappUrl(info?.whatsappNumber);

  return (
    <footer className="mt-20 bg-espresso text-cream">
      <Container className="grid gap-12 py-14 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="font-serif text-2xl font-semibold tracking-[0.2em]">SEEDY COFFEE</p>
          <p className="mt-1 text-[0.6rem] tracking-[0.3em] text-cream/60 uppercase">
            Citra Niaga • Samarinda
          </p>
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream/75">
            {SITE.footer.tagline}
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <nav aria-label="Jelajahi">
            <p className="text-[0.68rem] tracking-[0.22em] text-cream/60 uppercase">Jelajahi</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <Link to={PATHS.menu} className={linkClass}>
                  Menu
                </Link>
              </li>
              <li>
                <Link to={`${PATHS.home}#promosi`} className={linkClass}>
                  Promosi
                </Link>
              </li>
              <li>
                <Link to={`${PATHS.home}#lokasi`} className={linkClass}>
                  Lokasi & Jam Buka
                </Link>
              </li>
              <li>
                <Link to={PATHS.track} className={linkClass}>
                  Lacak Pesanan
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <p className="text-[0.68rem] tracking-[0.22em] text-cream/60 uppercase">Hubungi Kami</p>
            <ul className="mt-4 space-y-2.5">
              {whatsapp && (
                <li>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {info?.instagramUrl && (
                <li>
                  <a
                    href={info.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Instagram
                  </a>
                </li>
              )}
              {info?.mapsUrl && (
                <li>
                  <a
                    href={info.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Google Maps
                  </a>
                </li>
              )}
              {!whatsapp && !info?.instagramUrl && !info?.mapsUrl && (
                <li className="text-sm text-cream/50">Kontak akan segera tersedia.</li>
              )}
            </ul>
          </div>
        </div>
      </Container>

      <div className="border-t border-cream/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-cream/55 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} Seedy Coffee Samarinda. {SITE.footer.legal}
          </p>
          <p>Pembayaran dilakukan langsung di kasir.</p>
        </Container>
      </div>
    </footer>
  );
}
