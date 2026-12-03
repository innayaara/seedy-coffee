import { Link } from 'react-router-dom';
import { Clock, MapPin, ShoppingBag, StickyNote } from 'lucide-react';
import { PATHS } from '@/app/paths';
import { timeAgo } from '@/lib/formatDate';
import { formatRupiah } from '@/lib/formatRupiah';
import type { Order } from '../types';
import OrderActions from './OrderActions';
import OrderStatusBadge from './OrderStatusBadge';

/** Kartu pesanan untuk papan dapur/kasir. */
export default function DashboardOrderCard({ order, now }: { order: Order; now: Date }) {
  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-foam p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <Link
            to={PATHS.dashboard.orderDetail(order.id ?? 0)}
            className="font-mono text-sm font-semibold tracking-widest hover:underline"
          >
            {order.orderCode}
          </Link>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-cocoa">
            <Clock className="size-3" /> {timeAgo(order.createdAt, now)}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </header>

      <div className="text-sm">
        <p className="font-semibold">{order.customerName}</p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-cocoa">
          {order.orderType === 'dine_in' ? (
            <>
              <MapPin className="size-3" /> Meja {order.tableNumber ?? '-'}
            </>
          ) : (
            <>
              <ShoppingBag className="size-3" /> Bawa pulang
            </>
          )}
        </p>
      </div>

      <ul className="space-y-1.5 border-y border-line py-3 text-sm">
        {order.items.map((item) => (
          <li key={`${item.menuId}-${item.notes ?? ''}`}>
            <span className="font-medium">{item.quantity}×</span> {item.menuName}
            {item.notes && <span className="block pl-5 text-xs text-cocoa">↳ {item.notes}</span>}
          </li>
        ))}
      </ul>

      {order.notes && (
        <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
          <StickyNote className="mt-0.5 size-3.5 shrink-0" /> {order.notes}
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <span className="font-serif font-semibold">{formatRupiah(order.totalAmount)}</span>
        <OrderActions order={order} size="sm" />
      </div>
    </article>
  );
}
