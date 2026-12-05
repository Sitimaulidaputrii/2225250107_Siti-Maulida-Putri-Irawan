/**
 * Dijalankan setelah build di Netlify: menulis dist/_redirects agar /api/* diteruskan
 * ke server FastAPI. Alamat server diambil dari variabel lingkungan API_URL di dasbor Netlify,
 * mis. API_URL=https://ptlsv-space.onrender.com
 *
 * Tanpa API_URL, aplikasi tetap berjalan untuk belajar (materi, latihan, progres di perangkat);
 * hanya fitur yang butuh server (kelas, dasbor guru, sinkron, Tanya Sungi) tidak aktif.
 */
import { writeFileSync } from 'node:fs';

const api = (process.env.API_URL ?? '').trim().replace(/\/+$/, '');
const tujuan = new URL('../dist/_redirects', import.meta.url);

if (!api) {
  writeFileSync(tujuan, '# API_URL belum diatur: fitur server (kelas, dasbor guru, Tanya Sungi) tidak aktif.\n');
  console.log('[netlify] API_URL kosong → aplikasi berjalan tanpa server.');
} else {
  if (!/^https:\/\//.test(api)) throw new Error(`API_URL harus diawali https:// (sekarang: ${api})`);
  writeFileSync(tujuan, `/api/*  ${api}/api/:splat  200!\n`);
  console.log(`[netlify] /api/* → ${api}/api/`);
}
