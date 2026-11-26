/**
 * Pengalaman Belajar Ter-mediasi (MLE, Feuerstein) dalam model RMT (dokumen 11):
 *   - kartuMle: di awal modul → INTENSIONALITAS (tujuan), MAKNA (mengapa penting,
 *     dari konsep sehari-hari ke konsep ilmiah), dan ALAT BERPIKIR (alat psikologis Vygotsky).
 *   - bawaPulang: di akhir modul → TRANSENDENSI (prinsip umum yang berlaku di luar soal tadi)
 *     dan REFLEKSI (jurnal singkat, metakognisi & regulasi diri).
 * Teks dibuat pendek (≤ 2 kalimat per bagian) agar tetap sejalan dengan CLT.
 */
import { el } from '../dom.js';
import { catatJurnal } from '../penyimpanan.js';
import { sungiBerkata } from './maskot.js';

const PEMBUKA_REFLEKSI = [
  'Hari ini aku paham bahwa ',
  'Aku masih bingung tentang ',
  'Aturan ini juga bisa dipakai untuk ',
];

export function kartuMle(konten) {
  const r = konten.rmt;
  return el('section', { class: 'kartu kartu-mle', 'aria-label': 'Tujuan dan makna modul' },
    el('div', { class: 'mle-baris' },
      el('span', { class: 'mle-ikon', 'aria-hidden': 'true' }, '🎯'),
      el('div', {}, el('p', { class: 'mle-judul' }, 'Tujuan'), el('p', {}, konten.tujuan))),
    r?.makna ? el('div', { class: 'mle-baris' },
      el('span', { class: 'mle-ikon', 'aria-hidden': 'true' }, '💡'),
      el('div', {}, el('p', { class: 'mle-judul' }, 'Mengapa penting?'), el('p', {}, r.makna))) : null,
    r?.alat?.length ? el('div', { class: 'mle-baris' },
      el('span', { class: 'mle-ikon', 'aria-hidden': 'true' }, '🧰'),
      el('div', {}, el('p', { class: 'mle-judul' }, 'Alat berpikir'),
        el('ul', { class: 'mle-alat' }, ...r.alat.map((a) => el('li', {}, a))))) : null);
}

export function bawaPulang({ konten, onSelesai }) {
  const r = konten.rmt;
  const isian = el('textarea', {
    class: 'isian jurnal-isian',
    rows: '3',
    maxlength: '240',
    'aria-label': r.refleksi,
    placeholder: 'Tulis satu atau dua kalimat…',
  });
  const pesan = el('p', { class: 'redup', 'aria-live': 'polite' });
  const simpanTombol = el('button', {
    type: 'button',
    class: 'tombol',
    onclick: async () => {
      const teks = isian.value.trim();
      if (teks.length < 3) {
        pesan.textContent = 'Tulis sedikit dulu, ya. Boleh memakai salah satu pembuka di atas.';
        return;
      }
      await catatJurnal({ modul: konten.id, pertanyaan: r.refleksi, teks });
      onSelesai();
    },
  }, 'Simpan ke jurnal');
  return el('div', { class: 'kartu bawa-pulang' },
    sungiBerkata({ ekspresi: 'hore', ukuran: 52 },
      el('p', { class: 'mle-judul' }, '🎒 Bawa pulang'),
      el('p', {}, r.transendensi)),
    el('h3', {}, '📝 Jurnal refleksi'),
    el('p', {}, r.refleksi),
    el('div', { class: 'baris-pil' }, ...PEMBUKA_REFLEKSI.map((t) => el('button', {
      type: 'button',
      class: 'pil',
      onclick: () => {
        isian.value = t;
        isian.focus();
      },
    }, `${t.trim()}…`))),
    isian,
    pesan,
    el('div', { class: 'baris-tombol' },
      el('button', { type: 'button', class: 'tombol tombol-kedua', onclick: onSelesai }, 'Lewati'),
      simpanTombol));
}
