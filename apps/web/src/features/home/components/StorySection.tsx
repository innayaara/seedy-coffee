import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import SmartImage from '@/components/ui/SmartImage';
import { SITE } from '@/content/siteContent';
import { SITE_IMAGES } from '@/lib/assets';

export default function StorySection() {
  const { story } = SITE;

  return (
    <section id="tentang" className="scroll-mt-24 py-16 sm:py-24">
      <Container>
        <div className="grid overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(42,28,21,0.6)] lg:grid-cols-[1.05fr_1.15fr_0.8fr]">
          <div className="bg-espresso px-8 py-12 text-cream sm:px-12">
            <p className="text-[0.66rem] tracking-[0.24em] text-cream/55 uppercase">
              {story.eyebrow}
            </p>
            <h2 className="mt-5 text-3xl leading-tight font-semibold sm:text-[2rem]">
              {story.title}
            </h2>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-cream/75">
              {story.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <Link
              to={`${PATHS.home}#lokasi`}
              className="mt-8 inline-flex items-center gap-2 border-b border-cream/40 pb-1 text-[0.68rem] font-medium tracking-[0.16em] uppercase hover:border-cream"
            >
              {story.cta} <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <SmartImage
            src={SITE_IMAGES.story}
            alt="Secangkir kopi di Seedy Coffee"
            placeholderLabel="story-latte.jpg"
            className="h-72 w-full lg:h-full"
          />

          <div className="flex flex-col items-center justify-center bg-foam px-8 py-12 text-center">
            <p className="text-[0.62rem] tracking-[0.26em] text-cocoa uppercase">
              {story.philosophyEyebrow}
            </p>
            <p className="mt-6 font-serif text-3xl leading-snug tracking-[0.12em] uppercase sm:text-[2rem]">
              {story.philosophyLines.map((line, i) => (
                <span key={`${line}-${i}`} className="block">
                  {line}
                </span>
              ))}
            </p>
            <span aria-hidden="true" className="mt-6 h-px w-10 bg-line" />
            <p className="mt-5 font-serif text-sm text-cocoa italic">{story.philosophyTagline}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
