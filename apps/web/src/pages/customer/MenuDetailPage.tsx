
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import EmptyState from '@/components/feedback/EmptyState';
import ErrorState from '@/components/feedback/ErrorState';
import Skeleton from '@/components/feedback/Skeleton';
import Button from '@/components/ui/Button';
import LinkButton from '@/components/ui/LinkButton';
import SmartImage from '@/components/ui/SmartImage';
import { useMenu } from '@/features/menu/hooks';
import { ApiError } from '@/lib/apiClient';
import { formatRupiah } from '@/lib/formatRupiah';
import MenuCustomizationModal from '@/features/menu/components/MenuCustomizationModal';

export default function MenuDetailPage() {
  const menuId = Number(useParams().id);
  const { data: menu, isPending, isError, error, refetch } = useMenu(menuId);
  const [customizationOpen, setCustomizationOpen] = useState(false);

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

  return (
    <>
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

            <h1 className="mt-3 text-4xl font-bold tracking-tight">
              {menu.name}
            </h1>

            <p className="mt-4 font-serif text-2xl font-semibold">
              {formatRupiah(menu.price)}
            </p>

            {menu.description && (
              <p className="mt-5 max-w-lg text-[0.95rem] leading-relaxed text-cocoa">
                {menu.description}
              </p>
            )}

            <div className="mt-8 space-y-5 border-t border-line pt-8">
              <Button
                size="lg"
                onClick={() => setCustomizationOpen(true)}
                disabled={!menu.isAvailable}
                className="w-full sm:w-auto"
              >
                <ShoppingBag className="size-4" />
                Sesuaikan Pesanan
              </Button>

              <p className="text-xs text-cocoa">
                Pilih ukuran dan preferensi minuman sebelum menambahkan ke
                keranjang. Pembayaran dilakukan di kasir.
              </p>
            </div>
          </div>
        </article>
      </Container>

      <MenuCustomizationModal
        open={customizationOpen}
        menu={menu}
        onClose={() => setCustomizationOpen(false)}
      />
    </>
  );
}
