import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
import SmartImage from '@/components/ui/SmartImage';
import { toast } from '@/components/ui/toast.store';
import type { AdminPromotion } from '@/features/admin/promotions/api';
import {
  useAdminPromotions,
  useDeletePromotion,
  useSavePromotion,
} from '@/features/admin/promotions/hooks';
import ImageField from '@/features/admin/components/ImageField';
import { PROMO_STATUS_LABEL, getPromoStatus } from '@/features/promotions/status';
import type { PromoStatus } from '@/features/promotions/status';
import { getErrorMessage } from '@/lib/errorMessages';
import { formatDate, todayInBusinessZone } from '@/lib/formatDate';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

const promoSchema = z
  .object({
    title: z.string().trim().min(1, 'Judul wajib diisi').max(120, 'Maksimal 120 karakter'),
    description: z.string().trim().max(2000, 'Maksimal 2000 karakter'),
    bannerUrl: z
      .string()
      .trim()
      .regex(
        /^(\/(uploads|images)\/[A-Za-z0-9._\-/]+|https?:\/\/\S+)?$/,
        'Gunakan path /uploads/…, /images/…, atau URL http(s)',
      ),
    startDate: z.string().regex(DATE, 'Tanggal mulai wajib diisi'),
    endDate: z.string().regex(DATE, 'Tanggal berakhir wajib diisi'),
    isActive: z.boolean(),
  })
  .refine((v) => !DATE.test(v.startDate) || !DATE.test(v.endDate) || v.endDate >= v.startDate, {
    path: ['endDate'],
    message: 'Tanggal berakhir tidak boleh sebelum tanggal mulai',
  });

type PromoForm = z.infer<typeof promoSchema>;

const STATUS_TONE: Record<PromoStatus, 'success' | 'info' | 'neutral' | 'warning'> = {
  live: 'success',
  scheduled: 'info',
  ended: 'neutral',
  inactive: 'warning',
};

export default function PromotionsPage() {
  const query = useAdminPromotions();
  const remove = useDeletePromotion();
  const [editing, setEditing] = useState<AdminPromotion | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<AdminPromotion | null>(null);
  const today = todayInBusinessZone();

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(`Promo "${deleting.title}" dihapus`);
        setDeleting(null);
      },
      onError: (error) => {
        toast.error(getErrorMessage(error));
        setDeleting(null);
      },
    });
  };

  return (
    <section>
      <PageHeader
        title="Promosi"
        description="Atur banner dan informasi promo yang tampil di website. Promo bersifat informasi, tidak memotong harga otomatis."
        actions={
          <Button onClick={() => setEditing(null)}>
            <Plus className="size-3.5" /> Tambah promo
          </Button>
        }
      />

      <AsyncView
        query={query}
        isEmpty={(data) => data.length === 0}
        empty={
          <EmptyState
            title="Belum ada promo"
            description="Promo yang sedang tayang akan tampil di beranda."
            action={<Button onClick={() => setEditing(null)}>Tambah promo</Button>}
          />
        }
      >
        {(promos) => (
          <ul className="grid gap-4 lg:grid-cols-2">
            {promos.map((promo) => {
              const status = getPromoStatus(promo, today);
              return (
                <li
                  key={promo.id}
                  className="flex gap-4 rounded-2xl border border-line bg-foam p-4"
                >
                  <SmartImage
                    src={promo.bannerUrl}
                    alt=""
                    className="size-24 shrink-0 rounded-xl"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif text-lg leading-snug font-semibold">
                        {promo.title}
                      </h2>
                      <Badge tone={STATUS_TONE[status]}>{PROMO_STATUS_LABEL[status]}</Badge>
                    </div>
                    {promo.description && (
                      <p className="line-clamp-2 text-sm text-cocoa">{promo.description}</p>
                    )}
                    <p className="text-xs text-cocoa">
                      {formatDate(promo.startDate)} – {formatDate(promo.endDate)}
                    </p>
                    <div className="mt-auto flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => setEditing(promo)}>
                        <Pencil className="size-3.5" /> Ubah
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => setDeleting(promo)}>
                        <Trash2 className="size-3.5 text-red-800" /> Hapus
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </AsyncView>

      <Modal
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? 'Ubah promo' : 'Tambah promo'}
        size="lg"
      >
        <PromoFormBody promo={editing ?? null} onClose={() => setEditing(undefined)} />
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        danger
        title="Hapus promo?"
        message={
          <>
            Promo <strong>{deleting?.title}</strong> akan dihapus permanen.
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

function PromoFormBody({ promo, onClose }: { promo: AdminPromotion | null; onClose: () => void }) {
  const save = useSavePromotion();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PromoForm>({
    resolver: zodResolver(promoSchema),
    defaultValues: {
      title: promo?.title ?? '',
      description: promo?.description ?? '',
      bannerUrl: promo?.bannerUrl ?? '',
      startDate: promo?.startDate ?? '',
      endDate: promo?.endDate ?? '',
      isActive: promo?.isActive ?? true,
    },
  });

  const onSubmit = (values: PromoForm) =>
    save.mutate(
      { id: promo?.id, input: values },
      {
        onSuccess: () => {
          toast.success(promo ? 'Promo diperbarui' : 'Promo ditambahkan');
          onClose();
        },
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field label="Judul promo" error={errors.title?.message}>
        <input {...register('title')} className="field-input" />
      </Field>
      <Field label="Deskripsi" error={errors.description?.message}>
        <textarea {...register('description')} rows={3} className="field-input" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Mulai tayang" error={errors.startDate?.message}>
          <input {...register('startDate')} type="date" className="field-input" />
        </Field>
        <Field label="Berakhir" error={errors.endDate?.message}>
          <input {...register('endDate')} type="date" className="field-input" />
        </Field>
      </div>
      <Controller
        control={control}
        name="bannerUrl"
        render={({ field }) => (
          <ImageField
            label="Banner promo (opsional)"
            value={field.value}
            onChange={field.onChange}
            error={errors.bannerUrl?.message}
            hint="Tampil di sisi kanan banner promo di beranda."
          />
        )}
      />
      <label className="flex items-center gap-2.5 text-sm">
        <input type="checkbox" {...register('isActive')} className="size-4 accent-espresso" />
        Aktif (tampil jika tanggal hari ini berada dalam rentang tayang)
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
