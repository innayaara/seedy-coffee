import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { PATHS } from '@/app/paths';
import SmartImage from '@/components/ui/SmartImage';
import { toast } from '@/components/ui/toast.store';
import { useCartStore } from '@/features/cart/cart.store';
import { formatRupiah } from '@/lib/formatRupiah';
import type { Menu } from '../types';

/** Kartu produk gelap sesuai desain referensi. Dipakai di beranda dan katalog. */
export default function ProductCard({ menu }: { menu: Menu }) {
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem({ menuId: menu.id, name: menu.name, price: menu.price, imageUrl: menu.imageUrl });
    toast.success(`${menu.name} masuk keranjang`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-roast text-cream shadow-[0_14px_30px_-18px_rgba(42,28,21,0.7)]">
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
        <h3 className="font-serif text-lg font-semibold">
          <Link to={PATHS.menuDetail(menu.id)} className="hover:text-white/80">
            {menu.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-cream/65">
          {menu.description ?? ' '}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-cream/10 pt-4">
          <span className="font-serif text-base font-semibold">{formatRupiah(menu.price)}</span>
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Tambah ${menu.name} ke keranjang`}
            className="inline-flex size-8 items-center justify-center rounded-full bg-foam text-espresso transition-transform hover:scale-110"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>
    </article>
  );
}
