import { Link, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PATHS } from '@/app/paths';
import Container from '@/components/layout/Container';
import PageIntro from '@/components/layout/PageIntro';
import EmptyState from '@/components/feedback/EmptyState';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import LinkButton from '@/components/ui/LinkButton';
import { toast } from '@/components/ui/toast.store';
import { selectEstimatedTotal, useCartStore } from '@/features/cart/cart.store';
import { useCreateOrder } from '@/features/orders/hooks';
import { useRecentOrders } from '@/features/orders/recentOrders.store';
import { ApiError } from '@/lib/apiClient';
import { getErrorMessage } from '@/lib/errorMessages';
import { formatRupiah } from '@/lib/formatRupiah';

const checkoutSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, 'Nama minimal 2 karakter')
      .max(100, 'Nama terlalu panjang'),
    customerPhone: z
      .string()
      .trim()
      .regex(/^(\+?\d{8,15})?$/, 'Nomor HP tidak valid (8–15 digit)')
      .optional(),
    orderType: z.enum(['dine_in', 'takeaway']),
    tableNumber: z.string().trim().max(10, 'Maksimal 10 karakter').optional(),
    notes: z.string().trim().max(255, 'Maksimal 255 karakter').optional(),
  })
  .refine((v) => v.orderType !== 'dine_in' || Boolean(v.tableNumber), {
    path: ['tableNumber'],
    message: 'Nomor meja wajib diisi untuk makan di tempat',
  });

type CheckoutForm = z.infer<typeof checkoutSchema>;

const ORDER_TYPES = [
  { value: 'dine_in', label: 'Makan di tempat' },
  { value: 'takeaway', label: 'Bawa pulang' },
] as const;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const items = useCartStore((s) => s.items);
  const tableNumber = useCartStore((s) => s.tableNumber);
  const estimatedTotal = useCartStore(selectEstimatedTotal);
  const clearCart = useCartStore((s) => s.clear);
  const removeItems = useCartStore((s) => s.removeItems);
  const rememberOrder = useRecentOrders((s) => s.add);
  const createOrder = useCreateOrder();

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      orderType: 'dine_in',
      tableNumber,
      notes: '',
    },
  });
  const orderType = useWatch({ control, name: 'orderType' });

  if (items.length === 0) {
    return (
      <Container className="py-14">
        <EmptyState
          title="Keranjangmu masih kosong"
          action={<LinkButton to={PATHS.menu}>Pilih Menu</LinkButton>}
        />
      </Container>
    );
  }

  /** Menu yang sudah tidak tersedia dikeluarkan dari keranjang supaya pelanggan bisa langsung mencoba lagi. */
  const handleUnavailable = (error: ApiError) => {
    const indexes = error.details
      .map((d) => /^items\[(\d+)\]/.exec(d.field ?? '')?.[1])
      .filter((v): v is string => v !== undefined)
      .map(Number);
    const unavailable = indexes.map((i) => items[i]).filter(Boolean);
    if (unavailable.length === 0) return false;
    removeItems(unavailable.map((i) => i.menuId));
    toast.error(
      `${unavailable.map((i) => i.name).join(', ')} sedang tidak tersedia dan dihapus dari keranjang.`,
    );
    return true;
  };

  const onSubmit = (values: CheckoutForm) => {
    createOrder.mutate(
      {
        customerName: values.customerName,
        customerPhone: values.customerPhone || undefined,
        orderType: values.orderType,
        tableNumber: values.orderType === 'dine_in' ? values.tableNumber || undefined : undefined,
        notes: values.notes || undefined,
        items: items.map((i) => ({
          menuId: i.menuId,
          quantity: i.quantity,
          notes: i.notes.trim() || undefined,
        })),
      },
      {
        onSuccess: (order) => {
          rememberOrder(order.orderCode);
          clearCart();
          toast.success('Pesanan terkirim. Bayar di kasir ya.');
          navigate(PATHS.orderStatus(order.orderCode), { replace: true });
        },
        onError: (error) => {
          if (
            error instanceof ApiError &&
            error.code === 'MENU_UNAVAILABLE' &&
            handleUnavailable(error)
          )
            return;
          toast.error(getErrorMessage(error));
        },
      },
    );
  };

  return (
    <Container className="py-10 sm:py-14">
      <PageIntro
        eyebrow="Checkout"
        title="Detail Pesanan"
        description="Isi data singkat, lalu kirim pesananmu ke barista."
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-2xl bg-foam p-6 sm:p-8"
        >
          <Field label="Nama" error={errors.customerName?.message}>
            <input {...register('customerName')} autoComplete="name" className="field-input" />
          </Field>

          <Field
            label="Nomor HP (opsional)"
            error={errors.customerPhone?.message}
            hint="Dipakai kasir jika perlu menghubungi kamu."
          >
            <input
              {...register('customerPhone')}
              inputMode="tel"
              autoComplete="tel"
              className="field-input"
            />
          </Field>

          <fieldset>
            <legend className="mb-1.5 text-sm font-medium">Jenis pesanan</legend>
            <div className="grid grid-cols-2 gap-2">
              {ORDER_TYPES.map((type) => (
                <label
                  key={type.value}
                  className="cursor-pointer rounded-xl border border-line bg-cream px-4 py-3 text-center text-sm transition-colors has-[:checked]:border-espresso has-[:checked]:bg-espresso has-[:checked]:text-cream has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-caramel"
                >
                  <input
                    type="radio"
                    value={type.value}
                    {...register('orderType')}
                    className="sr-only"
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </fieldset>

          {orderType === 'dine_in' && (
            <Field
              label="Nomor meja"
              error={errors.tableNumber?.message}
              hint={
                tableNumber ? 'Terisi otomatis dari QR Code di mejamu. Boleh diubah.' : undefined
              }
            >
              <input {...register('tableNumber')} className="field-input" />
            </Field>
          )}

          <Field label="Catatan untuk pesanan (opsional)" error={errors.notes?.message}>
            <textarea {...register('notes')} rows={3} className="field-input" />
          </Field>

          <Button
            type="submit"
            size="lg"
            loading={createOrder.isPending}
            className="w-full uppercase"
          >
            Kirim Pesanan
          </Button>
          <p className="text-center text-xs text-cocoa">
            Tidak ada pembayaran online. Kamu membayar di kasir setelah pesanan dikirim.
          </p>
        </form>

        <aside className="space-y-4 rounded-2xl bg-espresso p-6 text-cream lg:sticky lg:top-24">
          <h2 className="font-serif text-xl font-semibold">Ringkasan</h2>
          <ul className="space-y-2.5 border-t border-cream/15 pt-4 text-sm">
            {items.map((item) => (
              <li key={item.menuId} className="flex justify-between gap-3">
                <span className="text-cream/80">
                  {item.quantity}× {item.name}
                </span>
                <span>{formatRupiah(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-cream/15 pt-4">
            <span className="text-sm text-cream/70">Perkiraan total</span>
            <span className="font-serif text-xl font-semibold">{formatRupiah(estimatedTotal)}</span>
          </div>
          <Link
            to={PATHS.cart}
            className="block text-center text-xs text-cream/70 hover:text-cream"
          >
            Ubah isi keranjang
          </Link>
        </aside>
      </div>
    </Container>
  );
}
