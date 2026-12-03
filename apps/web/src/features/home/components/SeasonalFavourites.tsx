import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import AsyncView from '@/components/feedback/AsyncView';
import EmptyState from '@/components/feedback/EmptyState';
import { SkeletonGrid } from '@/components/feedback/Skeleton';
import LinkButton from '@/components/ui/LinkButton';
import { SITE } from '@/content/siteContent';
import CategoryPills from '@/features/menu/components/CategoryPills';
import ProductCard from '@/features/menu/components/ProductCard';
import { useMenus } from '@/features/menu/hooks';

const FEATURED_COUNT = 4;

/** Menampilkan menu dari database, bisa difilter per kategori. */
export default function SeasonalFavourites() {
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const query = useMenus({ categoryId, limit: FEATURED_COUNT });

  return (
    <section id="menu-unggulan" className="scroll-mt-24 pt-20 sm:pt-28">
      <Container>
        <div className="flex flex-col gap-6 border-b border-line pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow">{SITE.menuSection.eyebrow}</p>
            <h2 className="mt-3 text-4xl font-bold tracking-tight">{SITE.menuSection.title}</h2>
            <p className="mt-3 text-[0.92rem] leading-relaxed text-cocoa">
              {SITE.menuSection.description}
            </p>
          </div>
          <LinkButton to={PATHS.menu} variant="secondary" className="self-start">
            Lihat Full Menu <ArrowRight className="size-3.5" />
          </LinkButton>
        </div>

        <div className="mt-8">
          <CategoryPills value={categoryId} onChange={setCategoryId} />
        </div>

        <div className="mt-8">
          <AsyncView
            query={query}
            loading={<SkeletonGrid count={FEATURED_COUNT} />}
            isEmpty={(data) => data.items.length === 0}
            empty={
              <EmptyState
                title="Menu belum tersedia"
                description="Menu akan tampil di sini setelah ditambahkan oleh admin."
              />
            }
          >
            {(data) => (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {data.items.map((menu) => (
                  <ProductCard key={menu.id} menu={menu} />
                ))}
              </div>
            )}
          </AsyncView>
        </div>
      </Container>
    </section>
  );
}
