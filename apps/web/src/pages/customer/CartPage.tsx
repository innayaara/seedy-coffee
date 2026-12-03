import { Link } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import PageIntro from '@/components/layout/PageIntro';
import EmptyState from '@/components/feedback/EmptyState';
import LinkButton from '@/components/ui/LinkButton';
import { selectEstimatedTotal, selectTotalItems, useCartStore } from '@/features/cart/cart.store';
import CartItemRow from '@/features/cart/components/CartItemRow';
import { formatRupiah } from '@/lib/formatRupiah';

export default function CartPage() {
  const items = useCartStore((s) => s.items);
  const totalItems = useCartStore(selectTotalItems);
  const estimatedTotal = useCartStore(selectEstimatedTotal);
  const clear = useCartStore((s) => s.clear);

  if (items.length === 0) {
    return (
      <Container className="py-14">
        <EmptyState
          title="Keranjangmu masih kosong"
          description="Pilih menu favoritmu dulu, lalu kembali ke sini untuk memesan."
          action={<LinkButton to={PATHS.menu}>Lihat Menu</LinkButton>}
        />
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <PageIntro
        eyebrow="Keranjang"
        title="Pesananmu"
        description={`${totalItems} item siap dipesan.`}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <ul className="space-y-3">
          {items.map((item) => (
            <CartItemRow key={item.menuId} item={item} />
          ))}
          <li>
            <button
              type="button"
              onClick={clear}
              className="text-xs text-cocoa underline hover:text-espresso"
            >
              Kosongkan keranjang
            </button>
          </li>
        </ul>

        <aside className="space-y-4 rounded-2xl bg-espresso p-6 text-cream lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-semibold">Ringkasan</h2>
          <div className="flex items-baseline justify-between border-t border-cream/15 pt-4">
            <span className="text-sm text-cream/70">Perkiraan total</span>
            <span className="font-serif text-2xl font-semibold">
              {formatRupiah(estimatedTotal)}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-cream/60">
            Total resmi dihitung server saat pesanan dikirim. Pembayaran dilakukan di kasir (mis.
            QRIS).
          </p>
          <LinkButton to={PATHS.checkout} variant="light" size="lg" className="w-full uppercase">
            Lanjut ke Detail Pesanan
          </LinkButton>
          <Link
            to={PATHS.menu}
            className="block text-center text-xs text-cream/70 hover:text-cream"
          >
            Tambah menu lain
          </Link>
        </aside>
      </div>
    </Container>
  );
}
