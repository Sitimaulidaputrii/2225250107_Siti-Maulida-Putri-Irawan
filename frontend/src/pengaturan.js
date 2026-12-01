/**
 * Pengaturan tampilan (per perangkat) dan pengaturan kelas (dari guru, untuk penelitian).
 */
import { ambil, simpan } from './penyimpanan.js';

export const PENGATURAN_BAWAAN = {
  ukuranHuruf: 'normal', // normal | besar | sangat-besar
  tema: 'gelap', // gelap (bawaan: biru malam) | terang | sistem
  kurangiAnimasi: false,
};

/** Fitur yang dapat diatur guru per kelas (F9.2, F12). */
export const KELAS_BAWAAN = {
  promptPenjelasan: true, // prompt penjelasan diri (GL04)
  skalaBeban: false, // skala usaha mental Paas & kuesioner beban kognitif
  pendampingAI: true, // pendamping AI "Tanya Sungi"
};

let cacheTampilan = null;
let cacheKelas = null;

export async function ambilPengaturan() {
  cacheTampilan ??= { ...PENGATURAN_BAWAAN, ...(await ambil('pengaturan', {})) };
  return cacheTampilan;
}

export async function simpanPengaturan(perubahan) {
  cacheTampilan = { ...(await ambilPengaturan()), ...perubahan };
  await simpan('pengaturan', cacheTampilan);
  terapkanTampilan(cacheTampilan);
  return cacheTampilan;
}

export async function ambilPengaturanKelas() {
  cacheKelas ??= { ...KELAS_BAWAAN, ...(await ambil('pengaturanKelas', {})) };
  return cacheKelas;
}

export async function simpanPengaturanKelas(nilai) {
  cacheKelas = { ...KELAS_BAWAAN, ...nilai };
  await simpan('pengaturanKelas', cacheKelas);
  window.dispatchEvent(new CustomEvent('pengaturan-kelas'));
  return cacheKelas;
}

/** Menerapkan pengaturan ke elemen <html> (atribut dibaca oleh CSS). */
export function terapkanTampilan(p) {
  const akar = document.documentElement;
  akar.dataset.huruf = p.ukuranHuruf;
  if (p.tema === 'sistem') delete akar.dataset.theme;
  else akar.dataset.theme = p.tema === 'gelap' ? 'dark' : 'light';
  akar.classList.toggle('kurangi-animasi', !!p.kurangiAnimasi);
  // Warna bilah status HP mengikuti tema yang benar-benar tampil
  const gelap = p.tema === 'gelap' || (p.tema === 'sistem' && matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', gelap ? '#1F2B60' : '#FFFFFF');
}
