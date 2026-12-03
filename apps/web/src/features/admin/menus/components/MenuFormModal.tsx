import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import Modal from '@/components/ui/Modal';
import Spinner from '@/components/ui/Spinner';
import ErrorState from '@/components/feedback/ErrorState';
import { toast } from '@/components/ui/toast.store';
import type { Menu } from '@/features/menu/types';
import { getErrorMessage } from '@/lib/errorMessages';
import { MENU_IMAGE_DIR } from '@/lib/assets';
import ImageField from '../../components/ImageField';
import { useAdminCategories } from '../../categories/hooks';
import type { AdminCategory } from '../../categories/api';
import { useSaveMenu } from '../hooks';

const IMAGE_PATTERN = /^(\/(uploads|images)\/[A-Za-z0-9._\-/]+|https?:\/\/\S+)?$/;

const menuSchema = z.object({
  categoryId: z.number({ error: 'Pilih kategori' }).int().positive('Pilih kategori'),
  name: z.string().trim().min(1, 'Nama wajib diisi').max(120, 'Maksimal 120 karakter'),
  description: z.string().trim().max(2000, 'Maksimal 2000 karakter'),
  price: z
    .number({ error: 'Harga wajib diisi' })
    .int('Harga harus bilangan bulat (rupiah)')
    .min(0, 'Harga tidak boleh negatif')
    .max(100_000_000, 'Harga maksimal Rp 100.000.000'),
  imageUrl: z
    .string()
    .trim()
    .regex(IMAGE_PATTERN, 'Gunakan path /uploads/…, /images/…, atau URL http(s)'),
  isAvailable: z.boolean(),
});

type MenuForm = z.infer<typeof menuSchema>;

interface MenuFormModalProps {
  open: boolean;
  menu: Menu | null; // null = tambah baru
  onClose: () => void;
}

export default function MenuFormModal({ open, menu, onClose }: MenuFormModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={menu ? 'Ubah menu' : 'Tambah menu'} size="lg">
      <MenuFormBody menu={menu} onClose={onClose} />
    </Modal>
  );
}

/**
 * Form baru dirender setelah daftar kategori termuat: <select> tidak bisa menerapkan nilai bawaan
 * (kategori menu yang diedit) jika <option>-nya belum ada saat form pertama kali dipasang.
 */
function MenuFormBody({ menu, onClose }: { menu: Menu | null; onClose: () => void }) {
  const categories = useAdminCategories();
  if (categories.isPending) return <Spinner />;
  if (categories.isError)
    return <ErrorState error={categories.error} onRetry={() => void categories.refetch()} />;
  return <MenuFormFields menu={menu} categories={categories.data} onClose={onClose} />;
}

function MenuFormFields({
  menu,
  categories,
  onClose,
}: {
  menu: Menu | null;
  categories: AdminCategory[];
  onClose: () => void;
}) {
  const save = useSaveMenu();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<MenuForm>({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      categoryId: menu?.categoryId,
      name: menu?.name ?? '',
      description: menu?.description ?? '',
      price: menu?.price,
      imageUrl: menu?.imageUrl ?? '',
      isAvailable: menu?.isAvailable ?? true,
    },
  });

  const onSubmit = (values: MenuForm) =>
    save.mutate(
      { id: menu?.id, input: values },
      {
        onSuccess: () => {
          toast.success(menu ? 'Menu diperbarui' : 'Menu ditambahkan');
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama menu" error={errors.name?.message}>
          <input {...register('name')} className="field-input" />
        </Field>
        <Field label="Kategori" error={errors.categoryId?.message}>
          <select {...register('categoryId', { valueAsNumber: true })} className="field-input">
            <option value="">Pilih kategori…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.isActive ? '' : ' (nonaktif)'}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Deskripsi" error={errors.description?.message}>
        <textarea {...register('description')} rows={3} className="field-input" />
      </Field>

      <Field
        label="Harga (Rupiah)"
        error={errors.price?.message}
        hint="Angka penuh tanpa titik, mis. 28000"
      >
        <input
          {...register('price', { valueAsNumber: true })}
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          className="field-input"
        />
      </Field>

      <Controller
        control={control}
        name="imageUrl"
        render={({ field }) => (
          <ImageField
            label="Foto menu"
            value={field.value}
            onChange={field.onChange}
            error={errors.imageUrl?.message}
            hint={`Rasio 4:3 disarankan. Aset sendiri: letakkan di public${MENU_IMAGE_DIR}/ lalu isi path-nya.`}
          />
        )}
      />

      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" {...register('isAvailable')} className="size-4 accent-espresso" />
        Tersedia (tampil di katalog dan bisa dipesan)
      </label>

      {categories.length === 0 && (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
          Belum ada kategori. Buat kategori terlebih dahulu di halaman Kategori.
        </p>
      )}

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button variant="secondary" onClick={onClose} disabled={save.isPending}>
          Batal
        </Button>
        <Button type="submit" loading={save.isPending}>
          Simpan
        </Button>
      </div>
    </form>
  );
}
