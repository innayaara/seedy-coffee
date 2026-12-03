import { Check, ChefHat, ClipboardCheck, Coffee } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { CUSTOMER_STATUS_TEXT, PROGRESS_STEPS } from '../types';
import type { OrderStatus } from '../types';

const ICONS: Record<OrderStatus, LucideIcon> = {
  pending: ClipboardCheck,
  processing: ChefHat,
  ready: Coffee,
  completed: Check,
  cancelled: Check,
};

/** Progres 4 tahap pesanan: diterima → disiapkan → siap → selesai. */
export default function OrderProgress({ status }: { status: OrderStatus }) {
  const currentIndex = PROGRESS_STEPS.indexOf(status);

  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Progres pesanan">
      {PROGRESS_STEPS.map((step, index) => {
        const done = index < currentIndex || status === 'completed';
        const active = index === currentIndex && status !== 'completed';
        const Icon = ICONS[step];
        return (
          <li
            key={step}
            aria-current={active ? 'step' : undefined}
            className="flex flex-col items-center gap-2 text-center"
          >
            <span
              className={`inline-flex size-11 items-center justify-center rounded-full border transition-colors ${
                done
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : active
                    ? 'border-espresso bg-espresso text-cream'
                    : 'border-line bg-foam text-cocoa/60'
              }`}
            >
              <Icon className="size-5" />
            </span>
            <span
              className={`text-[0.7rem] leading-tight ${done || active ? 'font-medium' : 'text-cocoa/70'}`}
            >
              {CUSTOMER_STATUS_TEXT[step].title}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
