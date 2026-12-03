/**
 * Teks statis (copywriting) halaman customer.
 *
 * Sumber: desain referensi homepage. Data usaha yang bisa berubah (alamat, jam buka, WhatsApp, Instagram,
 * promo, menu, harga) TIDAK ditulis di sini, melainkan diambil dari database lewat REST API
 * (diisi admin di dashboard).
 */
export const SITE = {
  brand: {
    name: 'Seedy Coffee',
    wordmark: 'SEEDY',
    subtitle: 'Coffee • Citra Niaga',
    locationLabel: 'Citra Niaga, Samarinda',
  },

  announcementTail: 'Nikmati kopi terbaik hari ini',

  hero: {
    eyebrow: 'Specialty Coffee • Citra Niaga',
    titleLine1: 'A Little Sip,',
    titleLine2: 'A Better Day.',
    description:
      'Kopi pilihan, aroma seduhan hangat, dan ruang nyaman di sudut bersejarah Citra Niaga Samarinda untuk menemani setiap cerita dan inspirasimu.',
    primaryCta: 'Jelajahi Menu',
    secondaryCta: 'Cerita Kami',
    caption: 'Ruang hangat untuk berhenti sejenak, di tengah kesibukan kota.',
    captionSource: 'Seedy Coffee Roastery',
    // CATATAN: angka di bawah berasal dari desain referensi. Pastikan akurat sebelum rilis,
    // atau kosongkan array ini agar bagian statistik disembunyikan.
    stats: [
      { value: '10K+', label: 'Pelanggan Setia' },
      { value: '4.9 ★', label: 'Rating Kafe' },
      { value: 'Citra Niaga', label: 'Samarinda' },
    ],
  },

  menuSection: {
    eyebrow: 'Menu Kami',
    title: 'Seasonal Favourites.',
    description:
      'Diracik dengan cermat menggunakan bahan pilihan bermutu tinggi. Dari sajian klasik hingga kreasi musiman, ada cita rasa tepat untuk harimu.',
  },

  promo: {
    chip: 'Promosi Terbaru',
    emptyTitle: 'Promo terbaru akan segera hadir.',
    emptyDescription: 'Pantau terus halaman ini untuk penawaran spesial dari Seedy Coffee.',
  },

  story: {
    eyebrow: 'Our Story',
    title: 'A space for good people.',
    paragraphs: [
      'Seedy Coffee bermula dari satu gagasan bersahaja: secangkir kopi istimewa mampu merajut kembali perjumpaan manusia.',
      'Bertempat di denyut sejarah Citra Niaga Samarinda, kami hadir sebagai rumah singgah untuk percakapan bermakna, hari yang lebih tenang, dan esok yang lebih cerah.',
    ],
    cta: 'Kunjungi Tempat Kami',
    philosophyEyebrow: 'Filosofi Seedy',
    philosophyLines: ['Good', 'People', 'Good', 'Coffee'],
    philosophyTagline: 'Always A Warmer Tomorrow.',
  },

  features: [
    {
      icon: 'coffee',
      title: 'Biji Kopi Pilihan',
      description: 'Sustainably sourced beans, disangrai segar untuk rasa optimal.',
    },
    {
      icon: 'award',
      title: 'Barista Berpengalaman',
      description: 'Standar seduh teliti dengan keahlian manual brew & espresso.',
    },
    {
      icon: 'sun',
      title: 'Ruang Teduh & Nyaman',
      description: 'Didesain ramah untuk bekerja, berbincang, atau sekadar rehat.',
    },
    {
      icon: 'smartphone',
      title: 'Order Cepat & Simpel',
      description: 'Pesan mandiri tanpa antre di kasir melalui website kami.',
    },
  ],

  location: {
    eyebrow: 'Lokasi & Waktu Operasional',
    title: 'Kunjungi Kami di Citra Niaga.',
    description:
      'Duduk santai di pusat keramaian kreatif Kota Samarinda. Nikmati semilir angin sore atau suasana hangat malam hari bersama sajian favorit Anda.',
    facilities:
      'Free Wi-Fi Berkecepatan Tinggi, Colokan Listrik di Setiap Sudut, Area Outdoor & Indoor AC',
    imageCaptionTitle: 'Kawasan Citra Niaga Samarinda',
    imageCaptionSubtitle: 'Pusat Kreativitas & Komunitas Kopi Samarinda',
  },

  footer: {
    tagline:
      'Menghadirkan secangkir ketenangan di tengah hangatnya Samarinda. Tempat berjumpa, berbincang, dan merayakan hari.',
    legal: 'Seluruh Hak Cipta Dilindungi.',
  },
} as const;
