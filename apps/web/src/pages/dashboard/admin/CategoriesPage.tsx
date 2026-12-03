import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import PageHeader from '@/components/dashboard/PageHeader';
import AsyncView from '@/components/feedback/AsyncView';
import EmptyState from '@/components/feedback/EmptyState';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import Field from '@/components/ui/Field';
import Modal from '@/components/ui/Modal';
import { toast } from '@/components/ui/toast.store';
import type { AdminCategory } from '@/features/admin/categories/api';
import {
  useAdminCategories,
  useDeleteCategory,
  useSaveCategory,
} from '@/features/admin/categories/hooks';
import { getErrorMessage } from '@/lib/errorMessages';

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Nama wajib diisi').max(60, 'Maksimal 60 karakter'),
  sortOrder: z
    .number({ error: 'Urutan wajib diisi' })
    .int('Harus bilangan bulat')
    .min(0, 'Minimal 0')
    .max(32767),
  isActive: z.boolean(),
});

type CategoryForm = z.infer<typeof categorySchema>;

export default function CategoriesPage() {
  const query = useAdminCategories();
  const remove = useDeleteCategory();
  const [editing, setEditing] = useState<AdminCategory | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(`Kategori "${deleting.name}" dihapus`);
        setDeleting(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error)); // mis. kategori masih dipakai menu
        setDeleting(null);
      },
    });
  };

  return (
    <section>
      <PageHeader
        title="Kategori"
        description="Kelompokkan menu dan atur urutan tampilnya di katalog."
        actions={
          <Button onClick={() => setEditing(null)}>
            <Plus className="size-3.5" /> Tambah kategori
          </Button>
        }
      />

      <AsyncView
        query={query}
        isEmpty={(data) => data.length === 0}
        empty={
          <EmptyState
            title="Belum ada kategori"
            description="Buat kategori (mis. Coffee, Non-Coffee) sebelum menambah menu."
            action={<Button onClick={() => setEditing(null)}>Tambah kategori</Button>}
          />
        }
      >
        {(categories) => (
          <div className="overflow-x-auto rounded-2xl border border-line bg-foam">
            <table className="w-full min-w-[34rem] text-left text-sm">
              <thead className="border-b border-line text-xs text-cocoa">
                <tr>
                  <th className="px-4 py-3 font-medium">Nama</th>
                  <th className="px-4 py-3 font-medium">Urutan</th>
                  <th className="px-4 py-3 font-medium">Jumlah menu</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-4 py-3 font-medium">{category.name}</td>
                    <td className="px-4 py-3 text-cocoa">{category.sortOrder}</td>
                    <td className="px-4 py-3 text-cocoa">{category.menuCount}</td>
                    <td className="px-4 py-3">
                      <Badge tone={category.isActive ? 'success' : 'neutral'}>
                        {category.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Ubah ${category.name}`}
                          onClick={() => setEditing(category)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Hapus ${category.name}`}
                          onClick={() => setDeleting(category)}
                        >
                          <Trash2 className="size-3.5 text-red-800" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AsyncView>

      <Modal
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? 'Ubah kategori' : 'Tambah kategori'}
        size="sm"
      >
        <CategoryFormBody category={editing ?? null} onClose={() => setEditing(undefined)} />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        danger
        title="Hapus kategori?"
        message={
          <>
            Kategori <strong>{deleting?.name}</strong> akan dihapus. Kategori yang masih dipakai
            menu tidak bisa dihapus; nonaktifkan saja jika tidak ingin menampilkannya.
          </>
        }
        confirmLabel="Ya, hapus"
        loading={remove.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </section>
  );
}

function CategoryFormBody({
  category,
  onClose,
}: {
  category: AdminCategory | null;
  onClose: () => void;
}) {
  const save = useSaveCategory();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? '',
      sortOrder: category?.sortOrder ?? 0,
      isActive: category?.isActive ?? true,
    },
  });

  const onSubmit = (values: CategoryForm) =>
    save.mutate(
      { id: category?.id, input: values },
      {
        onSuccess: () => {
          toast.success(category ? 'Kategori diperbarui' : 'Kategori ditambahkan');
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Nama kategori" error={errors.name?.message}>
        <input {...register('name')} className="field-input" />
      </Field>
      <Field
        label="Urutan tampil"
        error={errors.sortOrder?.message}
        hint="Angka kecil tampil lebih dulu."
      >
        <input
          {...register('sortOrder', { valueAsNumber: true })}
          type="number"
          min={0}
          className="field-input"
        />
      </Field>
      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" {...register('isActive')} className="size-4 accent-espresso" />
        Aktif (tampil di katalog)
      </label>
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
