import { api } from '@/lib/apiClient';

/** Upload gambar (JPG/PNG/WebP, maks. 2 MB). Mengembalikan URL yang disimpan pada menu/promo. */
export function uploadImage(file: File): Promise<{ url: string }> {
  const form = new FormData();
  form.append('image', file);
  return api.upload<{ url: string }>('/admin/uploads', form);
}
