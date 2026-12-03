const formatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

/** Format angka rupiah, contoh: 22000 -> "Rp 22.000". */
export function formatRupiah(amount: number): string {
  return formatter.format(amount);
}
