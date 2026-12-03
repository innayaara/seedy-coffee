import fs from 'node:fs';
import path from 'node:path';
import {
  BASE,
  SHOTS,
  TMP_DIR,
  bodyText,
  check,
  clickText,
  finish,
  hasText,
  launch,
  login,
  newSession,
  setValue,
  shot,
  sleep,
  typeInto,
  waitText,
} from './lib.mjs';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);
const PIXEL = path.join(TMP_DIR, 'pixel.png');
fs.writeFileSync(PIXEL, PNG);

const witaToday = (offsetDays = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Makassar' }).format(
    new Date(Date.now() + offsetDays * 86_400_000),
  );

const browser = await launch();
let exitCode = 1;
const pages = [];
try {
  // ================= 1. ADMIN mengisi data lewat dashboard =================
  console.log('\n[1] Admin: login dan isi data lewat UI');
  const admin = await newSession(browser);
  pages.push(admin.page);
  const ap = admin.page;
  await login(ap, 'admin@e2e.id', 'admin-e2e-12345', '/dashboard/orders');
  check('admin berhasil login dan diarahkan ke dashboard', ap.url().includes('/dashboard/orders'));
  check('sidebar admin menampilkan menu kelola', await hasText(ap, 'Info usaha'));

  // --- kategori ---
  await ap.goto(`${BASE}/dashboard/admin/categories`, { waitUntil: 'networkidle0' });
  check('halaman kategori menampilkan keadaan kosong', await hasText(ap, 'Belum ada kategori'));
  for (const name of ['Coffee', 'Makanan']) {
    await clickText(ap, 'Tambah kategori', 'button');
    await typeInto(ap, 'dialog[open] input[name=name]', name);
    await clickText(ap, 'Simpan', 'dialog[open] button');
    await waitText(ap, 'Kategori ditambahkan');
    await ap.waitForSelector('dialog[open]', { hidden: true });
  }
  check(
    'dua kategori dibuat lewat UI',
    (await bodyText(ap)).includes('Coffee') && (await bodyText(ap)).includes('Makanan'),
  );

  // duplikat ditolak dengan pesan jelas
  await clickText(ap, 'Tambah kategori', 'button');
  await typeInto(ap, 'dialog[open] input[name=name]', 'Coffee');
  await clickText(ap, 'Simpan', 'dialog[open] button');
  check('kategori duplikat ditolak', await hasText(ap, 'Nama kategori sudah dipakai'));
  await clickText(ap, 'Batal', 'dialog[open] button');

  // --- menu ---
  await ap.goto(`${BASE}/dashboard/admin/menus`, { waitUntil: 'networkidle0' });
  await clickText(ap, 'Tambah menu', 'button');
  // validasi client-side: simpan kosong
  await clickText(ap, 'Simpan', 'dialog[open] button');
  check(
    'form menu kosong menampilkan error validasi',
    (await hasText(ap, 'Nama wajib diisi')) && (await bodyText(ap)).includes('Pilih kategori'),
  );

  const categoryOptions = await ap.$$eval('dialog[open] select[name=categoryId] option', (os) =>
    os.map((o) => [o.value, o.textContent.trim()]),
  );
  const coffeeId = categoryOptions.find(([, t]) => t === 'Coffee')[0];
  const foodId = categoryOptions.find(([, t]) => t === 'Makanan')[0];

  await typeInto(ap, 'dialog[open] input[name=name]', 'Kopi Susu E2E');
  await ap.select('dialog[open] select[name=categoryId]', coffeeId);
  await typeInto(
    ap,
    'dialog[open] textarea[name=description]',
    'Espresso, susu segar, dan gula aren.',
  );
  await typeInto(ap, 'dialog[open] input[name=price]', '25000');
  const fileInput = await ap.$('dialog[open] input[type=file]');
  await fileInput.uploadFile(PIXEL);
  await waitText(ap, 'Gambar terunggah');
  const uploaded = await ap.$eval(
    'dialog[open] input[aria-label="Path Foto menu"]',
    (el) => el.value,
  );
  check(
    'upload gambar mengisi path /uploads/…',
    /^\/uploads\/[0-9a-f-]+\.png$/.test(uploaded),
    uploaded,
  );
  await clickText(ap, 'Simpan', 'dialog[open] button');
  await waitText(ap, 'Menu ditambahkan');
  await ap.waitForSelector('dialog[open]', { hidden: true });

  await clickText(ap, 'Tambah menu', 'button');
  await typeInto(ap, 'dialog[open] input[name=name]', 'Croissant E2E');
  await ap.select('dialog[open] select[name=categoryId]', foodId);
  await typeInto(ap, 'dialog[open] input[name=price]', '32000');
  await typeInto(
    ap,
    'dialog[open] input[aria-label="Path Foto menu"]',
    '/images/menu/croissant-e2e.jpg',
  );
  await clickText(ap, 'Simpan', 'dialog[open] button');
  await waitText(ap, 'Menu ditambahkan');
  await ap.waitForSelector('dialog[open]', { hidden: true });

  for (const [name, price] of [
    ['Matcha E2E', '30000'],
    ['Latte E2E', '28000'],
  ]) {
    await clickText(ap, 'Tambah menu', 'button');
    await typeInto(ap, 'dialog[open] input[name=name]', name);
    await ap.select('dialog[open] select[name=categoryId]', coffeeId);
    await typeInto(ap, 'dialog[open] input[name=price]', price);
    await clickText(ap, 'Simpan', 'dialog[open] button');
    await waitText(ap, 'Menu ditambahkan');
    await ap.waitForSelector('dialog[open]', { hidden: true });
  }
  const rows = await ap.$$eval('tbody tr', (r) => r.length);
  check('empat menu tampil di tabel admin', rows === 4, `rows=${rows}`);
  check(
    'harga ditampilkan dalam format rupiah',
    (await bodyText(ap)).replace(/\s/g, ' ').includes('Rp 25.000'),
  );
  await shot(ap, '01-admin-menus');

  // ubah harga lewat modal edit
  await ap.locator('button[aria-label="Ubah Latte E2E"]').click();
  await ap.waitForSelector('dialog[open] input[name=price]');
  await typeInto(ap, 'dialog[open] input[name=price]', '29000');
  await clickText(ap, 'Simpan', 'dialog[open] button');
  await waitText(ap, 'Menu diperbarui');
  await ap.waitForSelector('dialog[open]', { hidden: true });
  await sleep(800);
  check(
    'harga menu berhasil diubah (Rp 29.000)',
    (await bodyText(ap)).replace(/\s/g, ' ').includes('Rp 29.000'),
  );

  // --- promo ---
  await ap.goto(`${BASE}/dashboard/admin/promotions`, { waitUntil: 'networkidle0' });
  await clickText(ap, 'Tambah promo', 'button');
  await typeInto(ap, 'dialog[open] input[name=title]', 'Promo E2E Hari Ini');
  await typeInto(
    ap,
    'dialog[open] textarea[name=description]',
    'Diskon dine-in untuk pemesanan sebelum pukul 15.00 WITA.',
  );
  await setValue(ap, 'dialog[open] input[name=startDate]', witaToday(-1));
  await setValue(ap, 'dialog[open] input[name=endDate]', witaToday(30));
  await clickText(ap, 'Simpan', 'dialog[open] button');
  await waitText(ap, 'Promo ditambahkan');
  await ap.waitForSelector('dialog[open]', { hidden: true });
  check('promo tampil dengan status "Sedang tayang"', await hasText(ap, 'Sedang tayang'));

  // validasi: tanggal berakhir sebelum mulai
  await clickText(ap, 'Tambah promo', 'button');
  await typeInto(ap, 'dialog[open] input[name=title]', 'Promo Salah');
  await setValue(ap, 'dialog[open] input[name=startDate]', witaToday(5));
  await setValue(ap, 'dialog[open] input[name=endDate]', witaToday(1));
  await clickText(ap, 'Simpan', 'dialog[open] button');
  check(
    'tanggal promo terbalik ditolak',
    await hasText(ap, 'Tanggal berakhir tidak boleh sebelum tanggal mulai'),
  );
  await clickText(ap, 'Batal', 'dialog[open] button');

  // --- info usaha ---
  await ap.goto(`${BASE}/dashboard/admin/business-info`, { waitUntil: 'networkidle0' });
  await typeInto(ap, 'textarea[name=address]', 'Jl. Contoh No. 1, Samarinda (data uji E2E)');
  await typeInto(ap, 'input[name=mapsUrl]', 'https://maps.example.com/seedy');
  await typeInto(ap, 'input[name=whatsappNumber]', '0812-abc');
  await clickText(ap, 'Simpan perubahan', 'button');
  check('nomor WhatsApp tidak valid ditolak', await hasText(ap, 'Hanya angka, 8–15 digit'));
  await typeInto(ap, 'input[name=whatsappNumber]', '6281234567890');
  // jam operasional: sebagian terisi harus lengkap
  await setValue(ap, 'input[aria-label="Jam buka Senin"]', '00:00');
  await clickText(ap, 'Simpan perubahan', 'button');
  check(
    'jam operasional setengah terisi ditolak',
    await hasText(ap, 'Isi jam buka dan tutup untuk setiap hari'),
  );
  await setValue(ap, 'input[aria-label="Jam tutup Senin"]', '23:59');
  await clickText(ap, 'Samakan semua hari dengan Senin', 'button');
  await clickText(ap, 'Simpan perubahan', 'button');
  check('info usaha tersimpan', await hasText(ap, 'Info usaha disimpan'));

  // ================= 2. CUSTOMER: beranda =================
  console.log('\n[2] Customer: beranda');
  const cust = await newSession(browser);
  pages.push(cust.page);
  const cp = cust.page;
  await cp.goto(`${BASE}/?meja=7`, { waitUntil: 'networkidle0' });
  await sleep(600);
  const home = await bodyText(cp);
  check(
    'announcement bar memuat jam buka dari data usaha',
    /Buka setiap hari 00\.00 - 23\.59 WITA/i.test(home),
  );
  check('headline hero tampil', home.includes('A Little Sip,') && home.includes('A Better Day.'));
  check(
    'menu dari database tampil di "Seasonal Favourites"',
    home.includes('Seasonal Favourites.') && home.includes('Kopi Susu E2E'),
  );
  check('kartu menu menampilkan harga rupiah', home.replace(/\s/g, ' ').includes('Rp 25.000'));
  check(
    'promo aktif dari database tampil',
    home.includes('Promo E2E Hari Ini') && !home.includes('Promo Salah'),
  );
  check('alamat dari info usaha tampil', home.includes('Jl. Contoh No. 1, Samarinda'));
  check(
    'jam buka diformat "Setiap Hari: 00.00 – 23.59 WITA"',
    home.includes('Setiap Hari: 00.00 – 23.59 WITA'),
  );
  check('lencana "Buka Sekarang" muncul (jam 00.00-23.59)', home.includes('Buka Sekarang'));
  const mapsLink = await cp
    .$eval('a[href="https://maps.example.com/seedy"]', (a) => a.textContent)
    .catch(() => null);
  check('tombol petunjuk arah mengarah ke Google Maps', Boolean(mapsLink));
  check(
    'placeholder gambar tampil (aset belum ada), bukan ikon rusak',
    (await cp.$$eval(
      'img',
      (imgs) => imgs.filter((i) => i.naturalWidth === 0 && i.complete && i.src).length,
    )) === 0,
  );
  await shot(cp, '02-home-desktop');

  // filter kategori di beranda
  await cp.locator('button[aria-pressed]::-p-text(Makanan)').click();
  await sleep(700);
  const filtered = await bodyText(cp);
  check(
    'filter kategori "Makanan" hanya menampilkan menu kategori tsb',
    filtered.includes('Croissant E2E') && !filtered.includes('Kopi Susu E2E'),
  );
  await cp.locator('button[aria-pressed]::-p-text(Semua)').click();

  // ================= 3. CUSTOMER: katalog, detail, keranjang, checkout =================
  console.log('\n[3] Customer: katalog, detail, keranjang, checkout');
  await cp.goto(`${BASE}/menu`, { waitUntil: 'networkidle0' });
  check('katalog menampilkan 4 menu', (await cp.$$eval('article h3', (h) => h.length)) === 4);
  await typeInto(cp, 'main input[type=search]', 'matcha');
  await cp.keyboard.press('Enter');
  await sleep(600);
  check(
    'pencarian menyaring katalog dan menyimpan filter di URL',
    cp.url().includes('q=matcha') && (await cp.$$eval('article h3', (h) => h.length)) === 1,
  );
  await shot(cp, '03-menu-search');

  await cp.goto(`${BASE}/menu`, { waitUntil: 'networkidle0' });
  await cp.locator('button[aria-label="Tambah Kopi Susu E2E ke keranjang"]').click();
  await waitText(cp, 'Kopi Susu E2E masuk keranjang');
  check(
    'lencana keranjang di navbar menjadi 1',
    (await cp.$eval('a[aria-label^="Keranjang"]', (a) => a.getAttribute('aria-label'))).includes(
      '1 item',
    ),
  );

  await cp.locator('article h3 a::-p-text(Croissant E2E)').click();
  await cp.waitForSelector('h1::-p-text(Croissant E2E)');
  check(
    'halaman detail menu tampil',
    (await bodyText(cp)).replace(/\s/g, ' ').includes('Rp 32.000'),
  );
  await cp.locator('button[aria-label="Tambah jumlah"]').click();
  await typeInto(cp, 'input[placeholder^="Mis. less sugar"]', 'dipanaskan');
  await shot(cp, '04-menu-detail');
  await clickText(cp, 'Tambah ·', 'button');
  await waitText(cp, '2× Croissant E2E masuk keranjang');

  await cp.locator('a[aria-label^="Keranjang"]').click();
  await cp.waitForSelector('h1::-p-text(Pesananmu)');
  const cartText = (await bodyText(cp)).replace(/\s/g, ' ');
  check(
    'keranjang memuat dua menu dan perkiraan total Rp 89.000',
    cartText.includes('Croissant E2E') &&
      cartText.includes('Kopi Susu E2E') &&
      cartText.includes('Rp 89.000'),
    cartText.match(/Rp [\d.]+/g)?.join(','),
  );
  await shot(cp, '05-cart');

  await cp.locator('a::-p-text(Lanjut ke Detail Pesanan)').click();
  await cp.waitForSelector('input[name=customerName]');
  check(
    'nomor meja terisi otomatis dari QR (?meja=7)',
    (await cp.$eval('input[name=tableNumber]', (e) => e.value)) === '7',
  );
  // validasi
  await clickText(cp, 'Kirim Pesanan', 'button');
  check(
    'checkout tanpa nama menampilkan error validasi',
    await hasText(cp, 'Nama minimal 2 karakter'),
  );
  await typeInto(cp, 'input[name=customerName]', 'Rani E2E');
  await typeInto(cp, 'input[name=customerPhone]', '0812');
  await clickText(cp, 'Kirim Pesanan', 'button');
  check('nomor HP tidak valid ditolak', await hasText(cp, 'Nomor HP tidak valid'));
  await typeInto(cp, 'input[name=customerPhone]', '081234567890');
  await shot(cp, '06-checkout');
  await clickText(cp, 'Kirim Pesanan', 'button');
  await cp.waitForFunction(() => /\/orders\/SDY-/.test(location.pathname), { timeout: 10000 });
  const orderCode = cp.url().match(/SDY-[A-Z0-9]{6}/)[0];
  check(`pesanan terkirim dan diarahkan ke pelacakan (${orderCode})`, Boolean(orderCode));
  await waitText(cp, 'Pesanan diterima');
  const statusText = (await bodyText(cp)).replace(/\s/g, ' ');
  check(
    'halaman pelacakan menampilkan total resmi dari server (Rp 89.000) dan meja 7',
    statusText.includes('Rp 89.000') && statusText.includes('Meja 7'),
  );
  check(
    'keranjang dikosongkan setelah pesanan',
    (await cp.$eval('a[aria-label^="Keranjang"]', (a) => a.getAttribute('aria-label'))).includes(
      '0 item',
    ),
  );
  await shot(cp, '07-order-status-pending');

  // ================= 4. STAF memproses pesanan =================
  console.log('\n[4] Staf: memproses pesanan');
  const staff = await newSession(browser);
  pages.push(staff.page);
  const sp = staff.page;
  await login(sp, 'staf@e2e.id', 'staf-e2e-12345', '/dashboard/orders');
  check('sidebar staf TIDAK menampilkan menu admin', !(await bodyText(sp)).includes('Info usaha'));
  await waitText(sp, orderCode);
  const staffText = await bodyText(sp);
  check(
    'papan pesanan menampilkan pesanan baru beserta item dan catatan',
    staffText.includes('Rani E2E') &&
      staffText.includes('2× Croissant E2E') &&
      staffText.includes('dipanaskan'),
  );
  check(
    'judul tab browser memuat jumlah pesanan baru',
    (await sp.title()).startsWith('(1)'),
    await sp.title(),
  );
  await shot(sp, '08-staff-board');

  await clickText(sp, 'Terima & proses', 'button');
  await waitText(sp, `${orderCode}: Diproses`);
  // staf mencoba URL admin: dialihkan
  await sp.goto(`${BASE}/dashboard/admin/menus`, { waitUntil: 'networkidle0' });
  check(
    'staf yang membuka halaman admin dialihkan ke dashboard pesanan',
    sp.url().endsWith('/dashboard/orders'),
  );

  await cp.reload({ waitUntil: 'networkidle0' });
  check('customer melihat status "Sedang disiapkan"', await hasText(cp, 'Sedang disiapkan'));
  await shot(cp, '09-order-status-processing');

  await clickText(sp, 'Diproses', 'button[role=tab]');
  await waitText(sp, orderCode);
  await clickText(sp, 'Tandai siap', 'button');
  await waitText(sp, `${orderCode}: Siap`);
  await cp.reload({ waitUntil: 'networkidle0' });
  check('customer melihat status "Siap!"', await hasText(cp, 'Siap!'));

  await clickText(sp, 'Siap', 'button[role=tab]');
  await waitText(sp, orderCode);
  await clickText(sp, 'Selesaikan', 'button');
  await waitText(sp, `${orderCode}: Selesai`);
  await cp.reload({ waitUntil: 'networkidle0' });
  check('customer melihat status "Selesai"', await hasText(cp, 'Terima kasih sudah memesan'));

  // riwayat
  await sp.goto(`${BASE}/dashboard/history`, { waitUntil: 'networkidle0' });
  check('riwayat memuat pesanan selesai', await hasText(sp, orderCode));
  await typeInto(sp, 'input[type=search]', 'tidak-ada-nama');
  check(
    'pencarian riwayat tanpa hasil menampilkan keadaan kosong',
    await hasText(sp, 'Tidak ada pesanan'),
  );
  await shot(sp, '10-staff-history');

  // detail pesanan
  await sp.goto(`${BASE}/dashboard/history`, { waitUntil: 'networkidle0' });
  await sp.locator(`a::-p-text(${orderCode})`).click();
  await sp.waitForSelector('dt::-p-text(Ditangani oleh)');
  check('detail pesanan mencatat staf penangan', (await bodyText(sp)).includes('Staf E2E'));

  // ================= 5. Pembatalan + menu menjadi tidak tersedia =================
  console.log('\n[5] Pembatalan pesanan & keranjang kedaluwarsa');
  await cp.goto(`${BASE}/menu`, { waitUntil: 'networkidle0' });
  await cp.locator('button[aria-label="Tambah Croissant E2E ke keranjang"]').click();
  await cp.locator('button[aria-label="Tambah Matcha E2E ke keranjang"]').click();
  await waitText(cp, 'Matcha E2E masuk keranjang');

  // admin menonaktifkan Croissant saat customer masih memegang keranjang
  await ap.goto(`${BASE}/dashboard/admin/menus`, { waitUntil: 'networkidle0' });
  await ap.locator('button[aria-label="Ketersediaan Croissant E2E"]').click();
  await sleep(900);
  check(
    'switch ketersediaan menu berubah menjadi nonaktif',
    (await ap.$eval('button[aria-label="Ketersediaan Croissant E2E"]', (b) =>
      b.getAttribute('aria-checked'),
    )) === 'false',
  );

  await cp.goto(`${BASE}/checkout`, { waitUntil: 'networkidle0' });
  await typeInto(cp, 'input[name=customerName]', 'Budi E2E');
  await clickText(cp, 'Kirim Pesanan', 'button');
  check(
    'menu yang tidak tersedia dihapus otomatis dari keranjang dengan pesan jelas',
    await hasText(cp, 'Croissant E2E sedang tidak tersedia dan dihapus dari keranjang'),
  );
  check(
    'checkout tetap di halaman dan item lain tetap ada',
    cp.url().endsWith('/checkout') && (await bodyText(cp)).includes('Matcha E2E'),
  );
  await clickText(cp, 'Kirim Pesanan', 'button');
  await cp.waitForFunction(() => /\/orders\/SDY-/.test(location.pathname), { timeout: 10000 });
  const code2 = cp.url().match(/SDY-[A-Z0-9]{6}/)[0];
  await waitText(cp, 'Pesanan diterima'); // tunggu data pelacakan selesai dimuat
  const mainText = await cp.$eval('main', (el) => el.innerText); // toast lama tidak ikut dihitung
  check(
    `percobaan kedua berhasil tanpa Croissant (${code2})`,
    !mainText.includes('Croissant') && mainText.includes('Matcha E2E'),
  );

  await sp.goto(`${BASE}/dashboard/orders`, { waitUntil: 'networkidle0' });
  await waitText(sp, code2);
  await sp.locator('button::-p-text(Batalkan)').click();
  await waitText(sp, 'Batalkan pesanan?');
  await clickText(sp, 'Ya, batalkan', 'dialog[open] button');
  await waitText(sp, `${code2}: Dibatalkan`);
  await cp.reload({ waitUntil: 'networkidle0' });
  check('customer melihat pesanan dibatalkan', await hasText(cp, 'Pesanan ini dibatalkan'));
  await shot(cp, '11-order-cancelled');

  // halaman lacak pesanan
  await cp.goto(`${BASE}/track`, { waitUntil: 'networkidle0' });
  check(
    'halaman lacak menampilkan pesanan terbaru perangkat ini',
    (await bodyText(cp)).includes(orderCode) && (await bodyText(cp)).includes(code2),
  );
  await typeInto(cp, 'input[placeholder="SDY-XXXXXX"]', 'salah');
  await clickText(cp, 'Lacak', 'button[type=submit]');
  check('kode lacak dengan format salah ditolak', await hasText(cp, 'Format kode tidak valid'));
  await typeInto(cp, 'input[placeholder="SDY-XXXXXX"]', 'sdy-aaaaaa');
  await clickText(cp, 'Lacak', 'button[type=submit]');
  check(
    'kode yang tidak ada menampilkan "Pesanan tidak ditemukan"',
    await hasText(cp, 'Pesanan tidak ditemukan'),
  );

  // ================= 6. Asisten Seedy (mode mock) =================
  console.log('\n[6] Asisten Seedy');
  await cp.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await clickText(cp, 'Tanya Asisten Seedy', 'button');
  await typeInto(cp, 'input[aria-label="Pertanyaan untuk Asisten Seedy"]', 'ada promo apa?');
  await cp.keyboard.press('Enter');
  check('Asisten Seedy membalas lewat backend (mode AI_MOCK)', await hasText(cp, 'AI_MOCK aktif'));
  await shot(cp, '12-assistant', false);

  // ================= 7. Responsif =================
  console.log('\n[7] Responsif (seluler 390px)');
  const mobile = await newSession(browser, { width: 390, height: 844 });
  pages.push(mobile.page);
  const mp = mobile.page;
  for (const path of ['/', '/menu', '/cart', '/track', '/menu/1']) {
    await mp.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' });
    const overflow = await mp.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    check(`tanpa gulir horizontal di seluler: ${path}`, overflow <= 0, `lebih ${overflow}px`);
  }
  await mp.goto(`${BASE}/`, { waitUntil: 'networkidle0' });
  await shot(mp, '13-home-mobile');
  await mp.locator('button[aria-label="Buka menu"]').click();
  check('menu hamburger terbuka di seluler', await hasText(mp, 'Tentang Kami'));
  await mp.locator('nav[aria-label="Navigasi seluler"] a::-p-text(Lokasi)').click();
  await sleep(1200);
  check(
    'tautan #lokasi menggulir ke seksi lokasi',
    await mp.evaluate(() => {
      const r = document.getElementById('lokasi').getBoundingClientRect();
      return r.top < window.innerHeight && r.bottom > 0;
    }),
  );

  // dashboard di seluler
  const mAdmin = await newSession(browser, { width: 390, height: 844 });
  pages.push(mAdmin.page);
  await login(mAdmin.page, 'admin@e2e.id', 'admin-e2e-12345', '/dashboard/orders');
  for (const path of [
    '/dashboard/orders',
    '/dashboard/admin/menus',
    '/dashboard/admin/promotions',
    '/dashboard/admin/business-info',
  ]) {
    await mAdmin.page.goto(`${BASE}${path}`, { waitUntil: 'networkidle0' });
    const overflow = await mAdmin.page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    check(
      `tanpa gulir horizontal halaman dashboard di seluler: ${path}`,
      overflow <= 0,
      `lebih ${overflow}px`,
    );
  }
  await shot(mAdmin.page, '14-dashboard-mobile');

  // ================= 8. Error runtime =================
  console.log('\n[8] Error runtime di browser');
  const errors = pages.flatMap((p) => p.errors);
  check(
    'tidak ada pageerror / console.error selama seluruh skenario',
    errors.length === 0,
    errors.slice(0, 3).join(' | '),
  );
  exitCode = finish();
} catch (error) {
  console.error('\nSkenario berhenti karena error:', error.message);
  for (const [i, p] of pages.entries())
    await p.screenshot({ path: path.join(SHOTS, `error-${i}.png`) }).catch(() => {});
  finish();
} finally {
  await browser.close();
}
process.exit(exitCode);
