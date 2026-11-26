/**
 * Membuat ikon aplikasi dari maskot Sungi (src/components/maskot.js):
 *   public/icons/maskot.svg            — logo di bilah atas & favicon
 *   public/icons/icon-192.png, icon-512.png
 *   public/icons/icon-maskable-512.png — untuk Android (latar penuh, zona aman 80%)
 *   public/icons/apple-touch-icon.png  — untuk iPhone/iPad
 *
 * Jalankan:  npm run ikon
 * Memerlukan Google Chrome atau Microsoft Edge (atur CHROME_PATH bila tidak ditemukan).
 */
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { svgMaskot } from '../src/components/maskot.js';

const TUJUAN = new URL('../public/icons/', import.meta.url);
const LATAR = '#CFE2FF';
const KANDIDAT = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);

const peramban = KANDIDAT.find((p) => existsSync(p));
if (!peramban) {
  console.error('Chrome/Edge tidak ditemukan. Atur variabel CHROME_PATH.');
  process.exit(1);
}

const svg = svgMaskot('senang');
writeFileSync(new URL('maskot.svg', TUJUAN), `${svg}\n`);

/** @param bulat true → kotak bersudut membulat (ikon biasa); false → latar penuh */
const halaman = (ukuran, skala, bulat) => `<!doctype html><html><body style="margin:0;background:transparent">
  <div style="width:${ukuran}px;height:${ukuran}px;display:grid;place-items:center;background:${LATAR};
    border-radius:${bulat ? '22%' : '0'}">
    <div style="width:${ukuran * skala}px;height:${ukuran * skala}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div>
  </div></body></html>`;

const DAFTAR = [
  ['icon-192.png', 192, 0.86, true],
  ['icon-512.png', 512, 0.86, true],
  ['icon-maskable-512.png', 512, 0.66, false],
  ['apple-touch-icon.png', 180, 0.8, false],
];

const browser = await puppeteer.launch({ executablePath: peramban, headless: true });
const page = await browser.newPage();
for (const [nama, ukuran, skala, bulat] of DAFTAR) {
  await page.setViewport({ width: ukuran, height: ukuran });
  await page.setContent(halaman(ukuran, skala, bulat));
  await page.screenshot({ path: fileURLToPath(new URL(nama, TUJUAN)), omitBackground: true, clip: { x: 0, y: 0, width: ukuran, height: ukuran } });
  console.log('dibuat:', nama);
}
await browser.close();
