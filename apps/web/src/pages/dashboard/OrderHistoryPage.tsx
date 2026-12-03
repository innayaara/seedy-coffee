import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PATHS } from '@/app/paths';
import PageHeader from '@/components/dashboard/PageHeader';
import AsyncView from '@/components/feedback/AsyncView';
import EmptyState from '@/components/feedback/EmptyState';
import Pagination from '@/components/ui/Pagination';
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge';
import { useDashboardOrders } from '@/features/orders/hooks';
import type { OrderStatus } from '@/features/orders/types';
import { useDebounce } from '@/hooks/useDebounce';
import { formatDateTime } from '@/lib/formatDate';
import { formatRupiah } from '@/lib/formatRupiah';

const PAGE_SIZE = 20;

type StatusFilter = Extract<OrderStatus, 'completed' | 'cancelled'> | 'all';

/** Riwayat pesanan dengan filter status, rentang tanggal, dan pencarian kode/nama. */
export default function OrderHistoryPage() {
  const [status, setStatus] = useState<StatusFilter>('completed');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounce(searchText.trim());

  const query = useDashboardOrders({
    status: status === 'all' ? undefined : status,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    search: search || undefined,
    sort: 'newest',
    page,
    limit: PAGE_SIZE,
  });

  // Setiap filter berubah, kembali ke halaman 1
  const withReset =
    <T,>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setPage(1);
    };

  return (
    <section>
      <PageHeader
        title="Riwayat pesanan"
        description="Cari pesanan yang sudah selesai atau dibatalkan."
      />

      <div className="mb-5 grid gap-3 rounded-2xl border border-line bg-foam p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 text-xs text-cocoa">
          Status
          <select
            value={status}
            onChange={(e) => withReset(setStatus)(e.target.value as StatusFilter)}
            className="field-input"
          >
            <option value="completed">Selesai</option>
            <option value="cancelled">Dibatalkan</option>
            <option value="all">Semua status</option>
          </select>
        </label>
        <label className="space-y-1 text-xs text-cocoa">
          Dari tanggal
          <input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => withReset(setDateFrom)(e.target.value)}
            className="field-input"
          />
        </label>
        <label className="space-y-1 text-xs text-cocoa">
          Sampai tanggal
          <input
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => withReset(setDateTo)(e.target.value)}
            className="field-input"
          />
        </label>
        <label className="space-y-1 text-xs text-cocoa">
          Cari kode / nama
          <input
            type="search"
            value={searchText}
            onChange={(e) => withReset(setSearchText)(e.target.value)}
            placeholder="SDY-… atau nama"
            className="field-input"
          />
        </label>
      </div>

      <AsyncView
        query={query}
        isEmpty={(data) => data.items.length === 0}
        empty={
          <EmptyState
            title="Tidak ada pesanan"
            description="Coba ubah filter tanggal atau kata kunci."
          />
        }
      >
        {(data) => (
          <>
            <div className="overflow-x-auto rounded-2xl border border-line bg-foam">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b border-line text-xs text-cocoa">
                  <tr>
                    <th className="px-4 py-3 font-medium">Kode</th>
                    <th className="px-4 py-3 font-medium">Waktu</th>
                    <th className="px-4 py-3 font-medium">Pelanggan</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {data.items.map((order) => (
                    <tr key={order.id} className="hover:bg-cream/60">
                      <td className="px-4 py-3">
                        <Link
                          to={PATHS.dashboard.orderDetail(order.id ?? 0)}
                          className="font-mono font-semibold tracking-wider hover:underline"
                        >
                          {order.orderCode}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-cocoa">{formatDateTime(order.createdAt)}</td>
                      <td className="px-4 py-3">{order.customerName}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatRupiah(order.totalAmount)}
                      </td>
                      <td className="px-4 py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={data.meta.page}
              limit={data.meta.limit}
              total={data.meta.total}
              onChange={setPage}
            />
          </>
        )}
      </AsyncView>
    </section>
  );
}
