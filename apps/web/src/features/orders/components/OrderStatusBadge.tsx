import Badge from '@/components/ui/Badge';
import { ORDER_STATUS_LABEL } from '../types';
import type { OrderStatus } from '../types';

const TONE = {
  pending: 'warning',
  processing: 'info',
  ready: 'success',
  completed: 'neutral',
  cancelled: 'danger',
} as const;

export default function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={TONE[status]}>{ORDER_STATUS_LABEL[status]}</Badge>;
}
