
import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import SmartImage from '@/components/ui/SmartImage';
import { toast } from '@/components/ui/toast.store';
import { useCartStore } from '@/features/cart/cart.store';
import type { DrinkSize, SugarLevel, IceLevel } from '@/features/cart/cart.store';
import { formatRupiah } from '@/lib/formatRupiah';
import type { Menu } from '../types';

const LARGE_PRICE_EXTRA = 5000;

interface Props {
  open: boolean;
  menu: Menu | null;
  onClose: () => void;
}

function ChoiceButton({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
        selected
          ? 'border-espresso bg-espresso text-cream'
          : 'border-line bg-white text-espresso hover:border-espresso/50'
      }`}
    >
      {children}
    </button>
  );
}

export default function MenuCustomizationModal({ open, menu, onClose }: Props) {
  const addItem = useCartStore((state) => state.addItem);

  const [size, setSize] = useState<DrinkSize>('regular');
  const [sugarLevel, setSugarLevel] = useState<SugarLevel>('normal');
  const [iceLevel, setIceLevel] = useState<IceLevel>('normal');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const isDrink = Boolean(menu?.categoryName.toLowerCase().includes('coffee'));

  useEffect(() => {
    if (open) {
      setSize('regular');
      setSugarLevel('normal');
      setIceLevel('normal');
      setQuantity(1);
      setNotes('');
    }
  }, [open, menu?.id]);

  if (!menu) return null;

  const unitPrice =
    menu.price + (isDrink && size === 'large' ? LARGE_PRICE_EXTRA : 0);

  const totalPrice = unitPrice * quantity;

  const handleAdd = () => {
    addItem(
      {
        menuId: menu.id,
        name: menu.name,
        price: menu.price,
        imageUrl: menu.imageUrl,
        size: isDrink ? size : null,
        sugarLevel: isDrink ? sugarLevel : null,
        iceLevel: isDrink ? iceLevel : null,
      },
      quantity,
      notes.trim(),
    );

    toast.success(`${quantity}× ${menu.name} masuk keranjang`);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sesuaikan Pesanan"
      description={menu.name}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleAdd}>
            Tambah · {formatRupiah(totalPrice)}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <SmartImage
            src={menu.imageUrl}
            alt={menu.name}
            className="size-20 shrink-0 rounded-xl"
          />
          <div>
            <h3 className="font-serif text-lg font-semibold">{menu.name}</h3>
            <p className="mt-1 text-sm text-cocoa">
              {formatRupiah(unitPrice)} / item
            </p>
          </div>
        </div>

        {isDrink && (
          <>
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">
                Ukuran
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <ChoiceButton
                  selected={size === 'regular'}
                  onClick={() => setSize('regular')}
                >
                  <span className="block">Regular</span>
                  <span className="mt-1 block text-xs font-normal opacity-70">
                    Harga normal
                  </span>
                </ChoiceButton>

                <ChoiceButton
                  selected={size === 'large'}
                  onClick={() => setSize('large')}
                >
                  <span className="block">Large</span>
                  <span className="mt-1 block text-xs font-normal opacity-70">
                    +Rp5.000
                  </span>
                </ChoiceButton>
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">
                Level Gula
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <ChoiceButton
                  selected={sugarLevel === 'normal'}
                  onClick={() => setSugarLevel('normal')}
                >
                  Normal Sugar
                </ChoiceButton>

                <ChoiceButton
                  selected={sugarLevel === 'less'}
                  onClick={() => setSugarLevel('less')}
                >
                  Less Sugar
                </ChoiceButton>
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">
                Level Es
              </legend>
              <div className="grid grid-cols-2 gap-3">
                <ChoiceButton
                  selected={iceLevel === 'normal'}
                  onClick={() => setIceLevel('normal')}
                >
                  Normal Ice
                </ChoiceButton>

                <ChoiceButton
                  selected={iceLevel === 'less'}
                  onClick={() => setIceLevel('less')}
                >
                  Less Ice
                </ChoiceButton>
              </div>
            </fieldset>
          </>
        )}

        <div className="space-y-3">
          <label className="block text-sm font-semibold">
            Catatan tambahan (opsional)
          </label>
          <input
            type="text"
            value={notes}
            maxLength={255}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Contoh: pisahkan sedotan"
            className="field-input"
          />
        </div>

        <div className="flex items-center justify-between border-t border-line pt-5">
          <span className="text-sm font-semibold">Jumlah pesanan</span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Kurangi jumlah"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              className="inline-flex size-9 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5 disabled:opacity-40"
            >
              <Minus className="size-4" />
            </button>

            <span className="w-6 text-center font-semibold" aria-live="polite">
              {quantity}
            </span>

            <button
              type="button"
              aria-label="Tambah jumlah"
              disabled={quantity >= 99}
              onClick={() => setQuantity((current) => Math.min(99, current + 1))}
              className="inline-flex size-9 items-center justify-center rounded-full border border-espresso/25 hover:bg-espresso/5 disabled:opacity-40"
            >
              <Plus className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-sand p-4">
          <span className="text-sm font-semibold">Total pesanan</span>
          <span className="font-serif text-xl font-bold">
            {formatRupiah(totalPrice)}
          </span>
        </div>
      </div>
    </Modal>
  );
}
