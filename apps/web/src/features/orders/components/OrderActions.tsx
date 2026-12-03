import { useState } from 'react';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import { toast } from '@/components/ui/toast.store';
import { getErrorMessage } from '@/lib/errorMessages';
import { useUpdateOrderStatus } from '../hooks';
import { NEXT_ORDER_STATUSES, ORDER_STATUS_LABEL } from '../types';
import type { Order, OrderStatus } from '../types';

/** Teks tombol per status tujuan (dari sudut pandang staf). */
const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  processing: 'Terima & proses',
  ready: 'Tandai siap',
  completed: 'Selesaikan',
  cancelled: 'Batalkan',
};

/** Tombol aksi status. Pembatalan meminta konfirmasi. Aturan transisi akhir tetap di backend. */
export default function OrderActions({ order, size = 'md' }: { order: Order; size?: 'sm' | 'md' }) {
  const update = useUpdateOrderStatus();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const nextStatuses = NEXT_ORDER_STATUSES[order.status];

  if (order.id === undefined || nextStatuses.length === 0) return null;
  const id = order.id;

  const change = (status: OrderStatus) =>
    update.mutate(
      { id, status },
      {
        onSuccess: () => {
          toast.success(`${order.orderCode}: ${ORDER_STATUS_LABEL[status]}`);
          setConfirmCancel(false);
        },
        onError: (error) => {
          toast.error(getErrorMessage(error));
          setConfirmCancel(false);
        },
      },
    );

  const pendingStatus = update.isPending ? update.variables?.status : undefined;

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {nextStatuses.map((status) =>
          status === 'cancelled' ? (
            <Button
              key={status}
              variant="secondary"
              size={size}
              disabled={update.isPending}
              onClick={() => setConfirmCancel(true)}
            >
              {ACTION_LABEL[status]}
            </Button>
          ) : (
            <Button
              key={status}
              size={size}
              loading={pendingStatus === status}
              disabled={update.isPending}
              onClick={() => change(status)}
            >
              {ACTION_LABEL[status]}
            </Button>
          ),
        )}
      </div>
      <ConfirmDialog
        open={confirmCancel}
        danger
        title="Batalkan pesanan?"
        message={`Pesanan ${order.orderCode} atas nama ${order.customerName} akan dibatalkan dan tidak bisa dibuka kembali.`}
        confirmLabel="Ya, batalkan"
        loading={update.isPending}
        onConfirm={() => change('cancelled')}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}
