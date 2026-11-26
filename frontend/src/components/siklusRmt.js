/**
 * Siklus berpikir RMT di latihan (dokumen 11):
 *   Amati (analisis tugas, fase Input) → Kerjakan (manipulasi) → Uji (validasi) → Refleksi.
 *
 * - "Amati" memusatkan perhatian pada SATU ciri struktur soal yang menentukan strategi:
 *   apakah nanti kedua ruas dibagi/dikali bilangan negatif? → mencegah coba-coba (trial-and-error)
 *   dan melatih perencanaan sebelum menghitung. Dipakai di fase berbantuan saja (mediasi memudar).
 * - "Uji" mengajak siswa memvalidasi hasil sendiri dengan substitusi: satu bilangan di dalam
 *   dan satu di luar himpunan penyelesaian (rigor: ketepatan & pembuktian, bukan menebak).
 * Keduanya cukup satu ketukan agar tidak menambah beban kognitif (CLT).
 */
import { el } from '../dom.js';
import { memenuhi, selesaikan } from '../engine/penyelesai.js';
import { teksRapi } from '../ui/matematika.js';
import { cekSubstitusi } from './langkahDemiLangkah.js';
import { renderButir } from './soal.js';

/** Operasi kali/bagi yang membuat x sendirian (atau null bila koefisien x sudah 1). */
export function operasiKunci(langkah) {
  return [...langkah].reverse().find((l) => l.operasi && (l.operasi.jenis === 'bagi' || l.operasi.jenis === 'kali'))?.operasi ?? null;
}

/** Butir "Amati dulu" untuk soal dengan langkah dari mesin. */
export function butirAmati(langkah) {
  const dibalik = langkah.some((l) => l.dibalik);
  const op = operasiKunci(langkah);
  const kata = op ? (op.jenis === 'bagi' ? 'dibagi' : 'dikali') : null;
  const nilai = op ? teksRapi(String(op.nilai)) : null;
  const alasan = op
    ? `Nanti kedua ruas ${kata} ${nilai}, bilangan ${dibalik ? 'negatif' : 'positif'}.`
    : 'x tidak perlu dibagi atau dikali, karena koefisiennya sudah 1.';
  return {
    tipe: 'pilihan',
    pertanyaan: 'Amati dulu sebelum menghitung: untuk membuat x sendirian, apakah kedua ruas nanti dibagi atau dikali bilangan negatif?',
    opsi: ['Ya, jadi tandanya nanti dibalik', 'Tidak, jadi tandanya tetap'],
    benar: dibalik ? 0 : 1,
    umpan: dibalik
      ? [`${alasan} Rencanamu sudah benar.`, `Lihat lagi koefisien x. ${alasan}`]
      : [`Lihat lagi koefisien x. ${alasan}`, `${alasan} Rencanamu sudah benar.`],
  };
}

export function amatiSoal({ langkah, onSelesai }) {
  return el('div', { class: 'aktivitas rmt-amati' },
    el('p', { class: 'aktivitas-label' }, '🔎 Amati'),
    renderButir(butirAmati(langkah), ({ benarPertama }) => onSelesai(benarPertama)));
}

/** Bilangan uji (bulat): satu di dalam, satu di luar himpunan penyelesaian, dan batasnya bila bulat. */
export function bilanganUji(soal) {
  const h = selesaikan(soal);
  if (h.jenis !== 'batas') return [];
  const kanan = h.tanda.startsWith('>');
  const dalam = kanan ? h.nilai.bawah() + 1 : h.nilai.atas() - 1;
  const luar = kanan ? h.nilai.atas() - 1 : h.nilai.bawah() + 1;
  const daftar = [dalam, luar];
  if (h.nilai.q === 1) daftar.push(h.nilai.p);
  return [...new Set(daftar)].sort((a, b) => a - b);
}

/** Kartu "Uji jawabanmu": siswa memilih bilangan, aplikasi menunjukkan substitusinya di soal awal. */
export function ujiJawaban(soal, hasilTeks) {
  const hasil = el('div', { 'aria-live': 'polite' });
  const daftar = bilanganUji(soal);
  if (!daftar.length) return null;
  const tombol = daftar.map((t) => el('button', {
    type: 'button',
    class: 'pil',
    onclick: (e) => {
      tombol.forEach((b) => b.classList.toggle('aktif', b === e.currentTarget));
      const di = memenuhi(soal, t);
      const tt = teksRapi(String(t));
      hasil.replaceChildren(
        cekSubstitusi(soal, t, { judul: `Ganti x dengan ${tt} di soal awal:` }),
        el('p', { class: 'rmt-simpulan' }, di
          ? `${tt} ada di dalam himpunan penyelesaianmu dan memang membuat soal benar. Cocok ✔`
          : `${tt} ada di luar himpunan penyelesaianmu dan memang membuat soal salah. Cocok ✔`));
    },
  }, teksRapi(String(t))));
  return el('div', { class: 'aktivitas rmt-uji' },
    el('p', { class: 'aktivitas-label' }, '✔️ Uji jawabanmu'),
    el('p', {}, `Jawabanmu ${teksRapi(hasilTeks)}. Pilih satu bilangan, lalu lihat: apakah soal awal jadi benar? Bilangan di dalam himpunan harus membuatnya benar, di luar harus salah.`),
    el('div', { class: 'baris-pil' }, ...tombol),
    hasil);
}
