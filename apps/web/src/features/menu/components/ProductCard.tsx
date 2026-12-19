
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PATHS } from '@/app/paths';
import SmartImage from '@/components/ui/SmartImage';
import { formatRupiah } from '@/lib/formatRupiah';
import type { Menu } from '../types';
import MenuCustomizationModal from './MenuCustomizationModal';

export default function ProductCard({ menu }: { menu: Menu }) {
  const [customizationOpen, setCustomizationOpen] = useState(false);

  const hasImage =
    typeof menu.imageUrl === 'string' && menu.imageUrl.trim().length > 0;

  const addButton = (
    <button
      type="button"
      onClick={() => setCustomizationOpen(true)}
      disabled={!menu.isAvailable}
      aria-label={`Sesuaikan ${menu.name}`}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-foam text-espresso transition-transform hover:scale-110 disabled:opacity-40"
    >
      <Plus className="size-4" />
    </button>
  );

  return (
    <>
      {hasImage ? (
        // CARD MENU DENGAN GAMBAR
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-roast text-cream shadow-[0_14px_30px_-18px_rgba(42,28,21,0.7)]">
          <Link
            to={PATHS.menuDetail(menu.id)}
            className="relative block overflow-hidden"
            tabIndex={-1}
            aria-hidden="true"
          >
            <SmartImage
              src={menu.imageUrl}
              alt=""
              className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.04]"
            />

            <span className="absolute top-3 left-3 rounded-md bg-espresso/85 px-2 py-1 text-[0.58rem] font-medium tracking-[0.16em] text-cream uppercase backdrop-blur">
              {menu.categoryName}
            </span>
          </Link>

          <div className="flex flex-1 flex-col p-5">
            <h3 className="min-h-[3.1rem] line-clamp-2 font-serif text-lg font-semibold leading-snug">
              <Link
                to={PATHS.menuDetail(menu.id)}
                className="hover:text-white/80"
              >
                {menu.name}
              </Link>
            </h3>

            <p className="mt-1.5 min-h-[2.5rem] line-clamp-2 text-xs leading-relaxed text-cream/65">
              {menu.description ?? ' '}
            </p>

            <div className="mt-auto flex items-center justify-between border-t border-cream/10 pt-4">
              <span className="font-serif text-base font-semibold">
                {formatRupiah(menu.price)}
              </span>

              {addButton}
            </div>
          </div>
        </article>
      ) : (
        // CARD MENU TANPA GAMBAR: TANPA IKON
        <article className="flex h-[192px] min-w-0 flex-col overflow-hidden rounded-2xl bg-roast p-4 text-cream shadow-[0_14px_30px_-18px_rgba(42,28,21,0.7)]">
          <span className="w-fit rounded-md bg-cream/10 px-2 py-1 text-[0.55rem] font-medium tracking-[0.15em] text-cream/65 uppercase">
            {menu.categoryName}
          </span>

          <h3 className="mt-2 min-h-[2.5rem] line-clamp-2 font-serif text-base font-semibold leading-tight">
            <Link
              to={PATHS.menuDetail(menu.id)}
              className="hover:text-white/80"
            >
              {menu.name}
            </Link>
          </h3>

          <p className="mt-1 min-h-[2.5rem] line-clamp-2 text-xs leading-relaxed text-cream/65">
            {menu.description ?? ' '}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-cream/10 pt-3">
            <span className="font-serif text-sm font-semibold">
              {formatRupiah(menu.price)}
            </span>

            {addButton}
          </div>
        </article>
      )}

      <MenuCustomizationModal
        open={customizationOpen}
        menu={menu}
        onClose={() => setCustomizationOpen(false)}
      />
    </>
  );
}
