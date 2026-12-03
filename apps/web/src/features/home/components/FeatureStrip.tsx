import { Award, Coffee, Smartphone, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Container from '@/components/layout/Container';
import { SITE } from '@/content/siteContent';

const ICONS: Record<string, LucideIcon> = {
  coffee: Coffee,
  award: Award,
  sun: Sun,
  smartphone: Smartphone,
};

export default function FeatureStrip() {
  return (
    <section aria-label="Keunggulan" className="bg-sand/60 py-10">
      <Container>
        <ul className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {SITE.features.map((feature) => {
            const Icon = ICONS[feature.icon] ?? Coffee;
            return (
              <li key={feature.title} className="flex items-start gap-3.5">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sand-deep/70 text-caramel">
                  <Icon className="size-4" strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-sans text-[0.82rem] font-semibold">{feature.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-cocoa">{feature.description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
