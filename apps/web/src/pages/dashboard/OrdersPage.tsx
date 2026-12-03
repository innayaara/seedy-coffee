import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import PageHeader from '@/components/dashboard/PageHeader';
import AsyncView from '@/components/feedback/AsyncView';
import EmptyState from '@/components/feedback/EmptyState';
import LinkButton from '@/components/ui/LinkButton';
import DashboardOrderCard from '@/features/orders/components/DashboardOrderCard';
import { useDashboardOrders, useOrderSummary } from '@/features/orders/hooks';
import { ORDER_STATUS_LABEL } from '@/features/orders/types';
import type { OrderStatus } from '@/features/orders/types';
import { useNow } from '@/hooks/useNow';

const ACTIVE_STATUSES = ['pending', 'processing', 'ready'] as const;
const BASE_TITLE = 'Seedy Coffee · Dashboard';

/** Papan pesanan aktif: antrean terlama di atas, diperbarui otomatis setiap 10 detik. */
export default function OrdersPage() {
  const [status, setStatus] = useState<OrderStatus>('pending');
  const now = useNow();
  const summary = useOrderSummary();
  const query = useDashboardOrders({ status, sort: 'oldest', limit: 50 });

  // Jumlah pesanan baru ditampilkan di judul tab agar staf sadar tanpa harus membuka halaman ini
  const pendingCount = summary.data?.pending ?? 0;
  useEffect(() => {
    document.title =
      pendingCount > 0
        ? `(${pendingCount}) Pesanan masuk · ${BASE_TITLE}`
        : `Pesanan masuk · ${BASE_TITLE}`;
    return () => {
      document.title = 'Seedy Coffee';
    };
  }, [pendingCount]);

  return (
    <section>
      <PageHeader
        title="Pesanan masuk"
        description="Diperbarui otomatis setiap 10 detik."
        actions={
          <LinkButton to={PATHS.dashboard.history} variant="secondary">
            Riwayat pesanan
          </LinkButton>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Status pesanan">
        {ACTIVE_STATUSES.map((s) => {
          const count = summary.data?.[s];
          return (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={status === s}
              onClick={() => setStatus(s)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                status === s ? 'bg-espresso text-cream' : 'bg-sand text-espresso hover:bg-sand-deep'
              }`}
            >
              {ORDER_STATUS_LABEL[s]}
              {count !== undefined && (
                <span
                  className={`min-w-5 rounded-full px-1.5 text-xs ${
                    status === s ? 'bg-cream/20' : 'bg-espresso/10'
                  } ${s === 'pending' && count > 0 && status !== s ? 'bg-amber-500 text-white' : ''}`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <AsyncView
        query={query}
        isEmpty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            title={`Tidak ada pesanan "${ORDER_STATUS_LABEL[status].toLowerCase()}"`}
            description="Pesanan baru dari pelanggan akan muncul di sini."
          />
        }
      >
        {(data) => (
          <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3">
            {data.items.map((order) => (
              <DashboardOrderCard key={order.id} order={order} now={now} />
            ))}
          </div>
        )}
      </AsyncView>

      <p className="mt-8 text-xs text-cocoa">
        Pesanan yang sudah selesai atau dibatalkan ada di{' '}
        <Link to={PATHS.dashboard.history} className="underline">
          riwayat pesanan
        </Link>
        .
      </p>
    </section>
  );
}
