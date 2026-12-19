
import { Minus, Plus, Trash2 } from 'lucide-react';
import SmartImage from '@/components/ui/SmartImage';
import { formatRupiah } from '@/lib/formatRupiah';
import { useCartStore } from '../cart.store';
import type { CartItem } from '../cart.store';

const stepper =
  'inline-flex size-8 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5 disabled:opacity-40';

export default function CartItemRow({ item }: { item: CartItem }) {
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const updateNotes = useCartStore((s) => s.updateNotes);
  const removeItem = useCartStore((s) => s.removeItem);

  const customizations = [
    item.size === 'large' ? 'Large' : item.size === 'regular' ? 'Regular' : null,
    item.sugarLevel === 'normal'
      ? 'Normal Sugar'
      : item.sugarLevel === 'less'
        ? 'Less Sugar'
        : null,
    item.iceLevel === 'normal'
      ? 'Normal Ice'
      : item.iceLevel === 'less'
        ? 'Less Ice'
        : null,
  ].filter(Boolean);

  return (
    <li className="flex gap-4 rounded-2xl bg-foam p-4">
      <SmartImage
        src={item.imageUrl}
        alt=""
        className="size-20 shrink-0 rounded-xl sm:size-24"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-serif text-base font-semibold">
              {item.name}
            </p>
            <p className="text-sm text-cocoa">
              {formatRupiah(item.price)}
            </p>
          </div>

          <p className="shrink-0 font-serif font-semibold">
            {formatRupiah(item.price * item.quantity)}
          </p>
        </div>

        {customizations.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {customizations.map((option) => (
              <span
                key={option}
                className="rounded-full bg-sand px-2.5 py-1 text-[0.65rem] font-medium text-espresso"
              >
                {option}
              </span>
            ))}
          </div>
        )}

        <input
          type="text"
          value={item.notes}
          maxLength={255}
          placeholder="Catatan tambahan (opsional)"
          aria-label={`Catatan untuk ${item.name}`}
          onChange={(e) => updateNotes(item.cartItemId, e.target.value)}
          className="field-input py-2 text-xs"
        />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              className={stepper}
              aria-label={`Kurangi ${item.name}`}
              onClick={() =>
                updateQuantity(item.cartItemId, item.quantity - 1)
              }
            >
              <Minus className="size-3.5" />
            </button>

            <span
              className="w-6 text-center text-sm font-medium"
              aria-live="polite"
            >
              {item.quantity}
            </span>

            <button
              type="button"
              className={stepper}
              aria-label={`Tambah ${item.name}`}
              disabled={item.quantity >= 99}
              onClick={() =>
                updateQuantity(item.cartItemId, item.quantity + 1)
              }
            >
              <Plus className="size-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => removeItem(item.cartItemId)}
            className="inline-flex items-center gap-1.5 text-xs text-red-800 hover:underline"
          >
            <Trash2 className="size-3.5" />
            Hapus
          </button>
        </div>
      </div>
    </li>
  );
}
