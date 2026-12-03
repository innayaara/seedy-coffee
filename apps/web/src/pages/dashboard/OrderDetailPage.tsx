import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PATHS } from '@/app/paths';
import PageHeader from '@/components/dashboard/PageHeader';
import AsyncView from '@/components/feedback/AsyncView';
import OrderActions from '@/features/orders/components/OrderActions';
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge';
import { useDashboardOrder } from '@/features/orders/hooks';
import { formatDateTime } from '@/lib/formatDate';
import { formatRupiah } from '@/lib/formatRupiah';

export default function OrderDetailPage() {
  const orderId = Number(useParams().id);
  const query = useDashboardOrder(orderId);

  return (
    <section className="max-w-3xl">
      <Link
        to={PATHS.dashboard.orders}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-cocoa hover:text-espresso"
      >
        <ArrowLeft className="size-4" /> Kembali ke daftar
      </Link>

      <AsyncView query={query}>
        {(order) => (
          <>
            <PageHeader
              title={order.orderCode}
              description={`Dibuat ${formatDateTime(order.createdAt)}`}
              actions={<OrderStatusBadge status={order.status} />}
            />

            <div className="space-y-5">
              <dl className="grid gap-4 rounded-2xl border border-line bg-foam p-5 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-cocoa">Pelanggan</dt>
                  <dd className="font-medium">{order.customerName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-cocoa">Nomor HP</dt>
                  <dd className="font-medium">{order.customerPhone ?? '-'}</dd>
                </div>
                <div>
                  <dt className="text-xs text-cocoa">Jenis pesanan</dt>
                  <dd className="font-medium">
                    {order.orderType === 'dine_in'
                      ? `Makan di tempat · meja ${order.tableNumber ?? '-'}`
                      : 'Bawa pulang'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-cocoa">Ditangani oleh</dt>
                  <dd className="font-medium">{order.handledByName ?? 'Belum ada'}</dd>
                </div>
              </dl>

              {order.notes && (
                <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
                  Catatan pesanan: {order.notes}
                </p>
              )}

              <ul className="divide-y divide-line rounded-2xl border border-line bg-foam">
                {order.items.map((item) => (
                  <li key={`${item.menuId}-${item.notes ?? ''}`} className="p-4 text-sm">
                    <div className="flex justify-between gap-4">
                      <span>
                        {item.quantity}× {item.menuName}{' '}
                        <span className="text-cocoa">@ {formatRupiah(item.unitPrice)}</span>
                      </span>
                      <span>{formatRupiah(item.subtotal)}</span>
                    </div>
                    {item.notes && <p className="mt-1 text-xs text-cocoa">Catatan: {item.notes}</p>}
                  </li>
                ))}
                <li className="flex justify-between p-4 font-serif text-lg font-semibold">
                  <span>Total (bayar di kasir)</span>
                  <span>{formatRupiah(order.totalAmount)}</span>
                </li>
              </ul>

              <OrderActions order={order} />
            </div>
          </>
        )}
      </AsyncView>
    </section>
  );
}
