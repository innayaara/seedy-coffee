import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

export const BASE = process.env.E2E_BASE_URL || 'http://localhost:4173';
export const SHOTS = path.resolve(process.cwd(), 'e2e-output', 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });

export const results = [];
export function check(name, ok, detail = '') {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '  ✓' : '  ✗ GAGAL'} ${name}${!ok && detail ? ` → ${detail}` : ''}`);
}

const COMMON_BROWSERS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];

/** Memakai Chrome/Edge yang sudah terpasang (atur CHROME_PATH jika tidak terdeteksi). */
export async function launch() {
  const executablePath = process.env.CHROME_PATH || COMMON_BROWSERS.find((p) => fs.existsSync(p));
  if (!executablePath) {
    throw new Error(
      'Chrome/Edge tidak ditemukan. Atur variabel lingkungan CHROME_PATH ke berkas chrome/msedge.',
    );
  }
  return puppeteer.launch({
    executablePath,
    headless: 'shell',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--font-render-hinting=none',
    ],
  });
}

export const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'seedy-e2e-'));

/** Halaman baru dalam konteks terpisah (cookie/localStorage terisolasi) dengan perekam error. */
export async function newSession(browser, { width = 1440, height = 900 } = {}) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  await page.setViewport({ width, height });
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (/Failed to load resource/.test(text)) return; // aset gambar belum diletakkan: placeholder diharapkan
    page.errors.push(`console.error: ${text}`);
  });
  return { context, page };
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Isi input yang dikontrol React (date/time) lewat setter native + event input. */
export async function setValue(page, selector, value) {
  await page.waitForSelector(selector);
  await page.$eval(
    selector,
    (el, v) => {
      const proto =
        el instanceof HTMLTextAreaElement
          ? HTMLTextAreaElement.prototype
          : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    },
    value,
  );
}

export async function typeInto(page, selector, text) {
  await page.waitForSelector(selector);
  await page.focus(selector);
  // select() bekerja untuk semua tipe input (triple-click tidak memilih teks di <input type=number>)
  await page.$eval(selector, (el) => el.select());
  await page.keyboard.press('Backspace');
  await page.type(selector, text);
}

export async function clickText(page, text, scope = '') {
  const loc = page.locator(`${scope} ::-p-text(${text})`.trim());
  await loc.setTimeout(8000).click();
}

export async function waitText(page, text, timeout = 8000) {
  await page.waitForSelector(`::-p-text(${text})`, { timeout });
}

export async function hasText(page, text, timeout = 3000) {
  try {
    await waitText(page, text, timeout);
    return true;
  } catch {
    return false;
  }
}

export async function bodyText(page) {
  return page.evaluate(() => document.body.innerText);
}

export async function shot(page, name, fullPage = true) {
  await sleep(350); // beri waktu animasi selesai
  await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage });
}

export async function login(page, email, password, expectUrl) {
  await page.goto(`${BASE}/dashboard/login`, { waitUntil: 'networkidle0' });
  await typeInto(page, 'input[type=email]', email);
  await typeInto(page, 'input[type=password]', password);
  await clickText(page, 'Masuk', 'button');
  await page.waitForFunction((u) => location.pathname.startsWith(u), { timeout: 8000 }, expectUrl);
}

export function finish() {
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} pemeriksaan lolos`);
  if (failed.length)
    console.log('Gagal:\n' + failed.map((f) => ` - ${f.name} ${f.detail}`).join('\n'));
  return failed.length ? 1 : 0;
}
