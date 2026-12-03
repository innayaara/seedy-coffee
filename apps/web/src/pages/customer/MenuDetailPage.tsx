import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import EmptyState from '@/components/feedback/EmptyState';
import ErrorState from '@/components/feedback/ErrorState';
import Skeleton from '@/components/feedback/Skeleton';
import Button from '@/components/ui/Button';
import LinkButton from '@/components/ui/LinkButton';
import SmartImage from '@/components/ui/SmartImage';
import { toast } from '@/components/ui/toast.store';
import { useCartStore } from '@/features/cart/cart.store';
import { useMenu } from '@/features/menu/hooks';
import { ApiError } from '@/lib/apiClient';
import { formatRupiah } from '@/lib/formatRupiah';

export default function MenuDetailPage() {
  const menuId = Number(useParams().id);
  const { data: menu, isPending, isError, error, refetch } = useMenu(menuId);
  const addItem = useCartStore((s) => s.addItem);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  if (isPending) {
    return (
      <Container className="py-12">
        <Skeleton className="h-[28rem]" />
      </Container>
    );
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <Container className="py-12">
        {notFound ? (
          <EmptyState
            title="Menu tidak ditemukan"
            description="Menu ini mungkin sedang tidak tersedia atau sudah dihapus."
            action={<LinkButton to={PATHS.menu}>Kembali ke menu</LinkButton>}
          />
        ) : (
          <ErrorState error={error} onRetry={() => void refetch()} />
        )}
      </Container>
    );
  }

  const handleAdd = () => {
    addItem(
      { menuId: menu.id, name: menu.name, price: menu.price, imageUrl: menu.imageUrl },
      quantity,
      notes.trim(),
    );
    toast.success(`${quantity}× ${menu.name} masuk keranjang`);
  };

  return (
    <Container className="py-10 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-cocoa">
        <Link to={PATHS.menu} className="hover:text-espresso">
          Menu
        </Link>{' '}
        / <span className="text-espresso">{menu.name}</span>
      </nav>

      <article className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <SmartImage
          src={menu.imageUrl}
          alt={menu.name}
          loading="eager"
          className="aspect-[4/5] w-full rounded-3xl shadow-[0_30px_60px_-30px_rgba(42,28,21,0.6)] lg:aspect-square"
        />

        <div className="flex flex-col justify-center">
          <p className="eyebrow">{menu.categoryName}</p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight">{menu.name}</h1>
          <p className="mt-4 font-serif text-2xl font-semibold">{formatRupiah(menu.price)}</p>
          {menu.description && (
            <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-cocoa">
              {menu.description}
            </p>
          )}

          <div className="mt-8 space-y-5 border-t border-line pt-8">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium">Catatan (opsional)</span>
              <input
                type="text"
                value={notes}
                maxLength={255}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Mis. less sugar, tanpa es"
                className="field-input max-w-md"
              />
            </label>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3" role="group" aria-label="Jumlah">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  disabled={quantity <= 1}
                  onClick={() => setQuantity((q) => q - 1)}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5 disabled:opacity-40"
                >
                  <Minus className="size-4" />
                </button>
                <span className="w-8 text-center font-medium" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  disabled={quantity >= 99}
                  onClick={() => setQuantity((q) => q + 1)}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5 disabled:opacity-40"
                >
                  <Plus className="size-4" />
                </button>
              </div>
              <Button size="lg" onClick={handleAdd} disabled={!menu.isAvailable}>
                <ShoppingBag className="size-4" />
                Tambah · {formatRupiah(menu.price * quantity)}
              </Button>
            </div>
            <p className="text-xs text-cocoa">
              Pembayaran dilakukan di kasir setelah pesanan dikirim.
            </p>
          </div>
        </div>
      </article>
    </Container>
  );
}
