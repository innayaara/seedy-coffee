import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import PageHeader from '@/components/dashboard/PageHeader';
import AsyncView from '@/components/feedback/AsyncView';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import { toast } from '@/components/ui/toast.store';
import HoursEditor from '@/features/admin/business-info/components/HoursEditor';
import { emptyHours } from '@/features/admin/business-info/hours';
import type { HoursRow } from '@/features/admin/business-info/hours';
import { useUpdateBusinessInfo } from '@/features/admin/business-info/hooks';
import { useBusinessInfo } from '@/features/business/hooks';
import type { BusinessInfo } from '@/features/business/types';
import { DAY_ORDER } from '@/lib/businessHours';
import { getErrorMessage } from '@/lib/errorMessages';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const schema = z
  .object({
    name: z.string().trim().min(1, 'Nama usaha wajib diisi').max(120, 'Maksimal 120 karakter'),
    description: z.string().trim().max(2000, 'Maksimal 2000 karakter'),
    address: z.string().trim().max(255, 'Maksimal 255 karakter'),
    mapsUrl: z
      .string()
      .trim()
      .max(255)
      .refine((v) => v === '' || /^https?:\/\/\S+$/.test(v), 'Harus berupa URL http(s)'),
    whatsappNumber: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || /^\d{8,15}$/.test(v),
        'Hanya angka, 8–15 digit, format internasional (mis. 62812…)',
      ),
    instagramUrl: z
      .string()
      .trim()
      .max(255)
      .refine((v) => v === '' || /^https?:\/\/\S+$/.test(v), 'Harus berupa URL http(s)'),
    hours: z.array(
      z.object({
        day: z.enum(DAY_ORDER),
        isClosed: z.boolean(),
        open: z.string(),
        close: z.string(),
      }),
    ),
  })
  .superRefine((values, ctx) => {
    // Jam kosong semua = belum diisi (diperbolehkan). Jika sebagian diisi, hari yang buka wajib lengkap.
    const untouched = values.hours.every((h) => !h.isClosed && !h.open && !h.close);
    if (untouched) return;
    const incomplete = values.hours.find(
      (h) => !h.isClosed && !(TIME.test(h.open) && TIME.test(h.close)),
    );
    if (incomplete) {
      ctx.addIssue({
        code: 'custom',
        path: ['hours'],
        message: 'Isi jam buka dan tutup untuk setiap hari, atau tandai hari tersebut libur.',
      });
    }
  });

type BusinessForm = z.infer<typeof schema>;

function toFormHours(info: BusinessInfo | null): HoursRow[] {
  const byDay = new Map((info?.operatingHours ?? []).map((h) => [h.day, h]));
  return emptyHours().map((row) => {
    const saved = byDay.get(row.day);
    return saved
      ? { day: row.day, isClosed: saved.isClosed, open: saved.open ?? '', close: saved.close ?? '' }
      : row;
  });
}

export default function BusinessInfoPage() {
  const query = useBusinessInfo();

  return (
    <section className="max-w-3xl">
      <PageHeader
        title="Info usaha"
        description="Alamat, kontak, dan jam operasional yang tampil di website dan dipakai Asisten Seedy."
      />
      <AsyncView query={query}>{(info) => <BusinessInfoForm info={info} />}</AsyncView>
    </section>
  );
}

function BusinessInfoForm({ info }: { info: BusinessInfo | null }) {
  const update = useUpdateBusinessInfo();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessForm>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: info?.name ?? 'Seedy Coffee',
      description: info?.description ?? '',
      address: info?.address ?? '',
      mapsUrl: info?.mapsUrl ?? '',
      whatsappNumber: info?.whatsappNumber ?? '',
      instagramUrl: info?.instagramUrl ?? '',
      hours: toFormHours(info),
    },
  });

  const onSubmit = (values: BusinessForm) => {
    const untouched = values.hours.every((h) => !h.isClosed && !h.open && !h.close);
    update.mutate(
      {
        name: values.name,
        description: values.description || null,
        address: values.address || null,
        mapsUrl: values.mapsUrl || null,
        whatsappNumber: values.whatsappNumber || null,
        instagramUrl: values.instagramUrl || null,
        operatingHours: untouched
          ? null
          : values.hours.map((h) => ({
              day: h.day,
              isClosed: h.isClosed,
              open: h.isClosed ? null : h.open,
              close: h.isClosed ? null : h.close,
            })),
      },
      {
        onSuccess: () => toast.success('Info usaha disimpan'),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border border-line bg-foam p-6"
    >
      <Field label="Nama usaha" error={errors.name?.message}>
        <input {...register('name')} className="field-input" />
      </Field>
      <Field label="Deskripsi singkat" error={errors.description?.message}>
        <textarea {...register('description')} rows={3} className="field-input" />
      </Field>
      <Field label="Alamat" error={errors.address?.message}>
        <textarea {...register('address')} rows={2} className="field-input" />
      </Field>
      <Field
        label="Tautan Google Maps"
        error={errors.mapsUrl?.message}
        hint="Dipakai untuk tombol “Petunjuk Arah”."
      >
        <input
          {...register('mapsUrl')}
          type="url"
          inputMode="url"
          placeholder="https://maps.app.goo.gl/…"
          className="field-input"
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Nomor WhatsApp pemilik"
          error={errors.whatsappNumber?.message}
          hint="Tujuan tombol keluhan di Asisten Seedy. Contoh: 628123456789"
        >
          <input {...register('whatsappNumber')} inputMode="numeric" className="field-input" />
        </Field>
        <Field label="Tautan Instagram" error={errors.instagramUrl?.message}>
          <input {...register('instagramUrl')} type="url" inputMode="url" className="field-input" />
        </Field>
      </div>

      <Controller
        control={control}
        name="hours"
        render={({ field }) => (
          <HoursEditor
            value={field.value}
            onChange={field.onChange}
            error={errors.hours?.message}
          />
        )}
      />

      <div className="flex justify-end border-t border-line pt-5">
        <Button type="submit" size="lg" loading={update.isPending}>
          Simpan perubahan
        </Button>
      </div>
    </form>
  );
}
