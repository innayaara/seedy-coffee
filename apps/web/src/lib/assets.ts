/**
 * Path gambar statis situs. Berkas fisik diletakkan di `public/images/` (lihat public/images/README.md).
 * Jika berkas belum ada, <SmartImage> otomatis menampilkan placeholder netral.
 */
export const SITE_IMAGES = {
  /** Foto interior kafe untuk hero beranda. Rasio ±4:3 (mis. 1600x1200). */
  hero: '/images/site/hero-main.jpg',
  /** Foto latte/kopi untuk seksi "Our Story". Rasio ±4:5 (mis. 1200x1500). */
  story: '/images/site/story-latte.jpg',
  /** Foto tampak depan kedai untuk seksi lokasi. Rasio ±16:10 (mis. 1600x1000). */
  location: '/images/site/location-storefront.jpg',
} as const;

/** Folder foto menu. Nama berkas disarankan: `<slug-nama-menu>.jpg`, mis. `/images/menu/classic-latte.jpg`. */
export const MENU_IMAGE_DIR = '/images/menu';
