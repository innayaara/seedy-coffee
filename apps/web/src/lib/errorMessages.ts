import { ApiError } from '@/lib/apiClient';

/** Pemetaan kode error API ke pesan yang ramah untuk pengguna. */
const MESSAGES: Record<string, string> = {
  VALIDATION_ERROR: 'Data yang kamu isi belum sesuai. Periksa kembali form-nya.',
  UNAUTHORIZED: 'Sesi login berakhir atau email/password salah.',
  FORBIDDEN: 'Kamu tidak punya akses ke halaman ini.',
  NOT_FOUND: 'Data yang dicari tidak ditemukan.',
  MENU_UNAVAILABLE: 'Ada menu yang sedang tidak tersedia. Perbarui keranjang lalu coba lagi.',
  INVALID_STATUS_TRANSITION: 'Status pesanan tidak bisa diubah ke status tersebut.',
  RATE_LIMITED: 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.',
  AI_UNAVAILABLE: 'Asisten Seedy sedang tidak tersedia. Coba lagi sebentar lagi.',
  NOT_IMPLEMENTED: 'Fitur ini belum tersedia.',
  NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa koneksi internet.',
  INTERNAL_ERROR: 'Terjadi kesalahan di server. Coba lagi nanti.',
};

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    // Validasi server: sertakan detail pertama agar pengguna tahu bagian mana yang salah
    if (error.code === 'VALIDATION_ERROR' && error.details[0]?.message) {
      return `${MESSAGES.VALIDATION_ERROR} ${error.details[0].message}`;
    }
    return MESSAGES[error.code] ?? error.message;
  }
  if (error instanceof Error) return error.message;
  return 'Terjadi kesalahan yang tidak diketahui.';
}
