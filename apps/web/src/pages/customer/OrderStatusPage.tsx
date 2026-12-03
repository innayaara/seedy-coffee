import { useParams } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import EmptyState from '@/components/feedback/EmptyState';
import ErrorState from '@/components/feedback/ErrorState';
import Skeleton from '@/components/feedback/Skeleton';
import LinkButton from '@/components/ui/LinkButton';
import OrderProgress from '@/features/orders/components/OrderProgress';
import { useOrderStatus } from '@/features/orders/hooks';
import { CUSTOMER_STATUS_TEXT } from '@/features/orders/types';
import { ApiError } from '@/lib/apiClient';
import { formatDateTime } from '@/lib/formatDate';
import { formatRupiah } from '@/lib/formatRupiah';

export default function OrderStatusPage() {
  const { orderCode = '' } = useParams();
  const { data: order, isPending, isError, error, refetch, isFetching } = useOrderStatus(orderCode);

  if (isPending) {
    return (
      <Container className="py-12">
        <Skeleton className="h-96" />
      </Container>
    );
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <Container className="max-w-2xl py-12">
        {notFound ? (
          <EmptyState
            title="Pesanan tidak ditemukan"
            description="Periksa kembali kode pesananmu. Kode terdiri dari SDY- diikuti 6 karakter."
            action={<LinkButton to={PATHS.track}>Coba kode lain</LinkButton>}
          />
        ) : (
          <ErrorState error={error} onRetry={() => void refetch()} />
        )}
      </Container>
    );
  }

  const text = CUSTOMER_STATUS_TEXT[order.status];
  const cancelled = order.status === 'cancelled';

  return (
    <Container className="max-w-2xl py-10 sm:py-14">
      <div className="rounded-3xl bg-foam p-6 sm:p-9">
        <p className="eyebrow">Kode pesanan</p>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-[0.08em]">{order.orderCode}</h1>
        <p className="mt-2 text-xs text-cocoa">
          Dibuat {formatDateTime(order.createdAt)}
          {order.orderType === 'dine_in' && order.tableNumber ? ` · Meja ${order.tableNumber}` : ''}
          {order.orderType === 'takeaway' ? ' · Bawa pulang' : ''}
        </p>

        <div className="mt-8">
          {cancelled ? (
            <div
              role="status"
              className="rounded-2xl border border-red-200 bg-red-50 p-5 text-center"
            >
              <p className="font-serif text-lg font-semibold text-red-900">{text.title}</p>
              <p className="mt-1 text-sm text-red-900/80">{text.description}</p>
            </div>
          ) : (
            <>
              <OrderProgress status={order.status} />
              <div
                role="status"
                aria-live="polite"
                className="mt-6 rounded-2xl bg-espresso p-5 text-center text-cream"
              >
                <p className="font-serif text-xl font-semibold">{text.title}</p>
                <p className="mt-1 text-sm text-cream/75">{text.description}</p>
              </div>
            </>
          )}
        </div>

        <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-cream/50">
          {order.items.map((item) => (
            <li
              key={`${item.menuId}-${item.notes ?? ''}`}
              className="flex justify-between gap-4 p-4 text-sm"
            >
              <div>
                <p>
                  {item.quantity}× {item.menuName}
                </p>
                {item.notes && <p className="text-xs text-cocoa">Catatan: {item.notes}</p>}
              </div>
              <span>{formatRupiah(item.subtotal)}</span>
            </li>
          ))}
          <li className="flex justify-between p-4 font-serif text-lg font-semibold">
            <span>Total</span>
            <span>{formatRupiah(order.totalAmount)}</span>
          </li>
        </ul>

        <p className="mt-5 text-center text-xs text-cocoa">
          {cancelled ? '' : 'Bayar di kasir dengan menyebutkan kode pesanan di atas. '}
          Halaman ini diperbarui otomatis{isFetching ? ' …' : '.'}
        </p>
      </div>

      <div className="mt-6 flex justify-center gap-3">
        <LinkButton to={PATHS.menu} variant="secondary">
          Pesan lagi
        </LinkButton>
        <LinkButton to={PATHS.track} variant="ghost">
          Lacak pesanan lain
        </LinkButton>
      </div>
    </Container>
  );
}
