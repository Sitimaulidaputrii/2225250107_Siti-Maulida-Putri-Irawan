/**
 * Kotak umpan balik bersama: Sungi (ekspresi sesuai hasil) + judul + isi.
 * Pesan selalu tertulis sebagai teks; Sungi hanya hiasan (aria-hidden).
 */
import { el } from '../dom.js';
import { maskot } from './maskot.js';

/** Mengisi ulang elemen `kotak` menjadi umpan balik. */
export function isiUmpan(kotak, { benar, judul, isi = [] }) {
  kotak.hidden = false;
  kotak.className = benar ? 'umpan umpan-benar' : 'umpan umpan-cek';
  kotak.setAttribute('role', 'status');
  kotak.setAttribute('aria-live', 'polite');
  kotak.replaceChildren(
    maskot({ ekspresi: benar ? 'hore' : 'semangat', ukuran: 44 }),
    el('div', { class: 'umpan-isi' },
      el('p', { class: 'umpan-judul' }, judul ?? (benar ? 'Tepat!' : 'Belum tepat')),
      ...isi.filter(Boolean)));
  return kotak;
}

/** Membuat kotak umpan balik baru. */
export function buatUmpan(opsi) {
  return isiUmpan(el('div', {}), opsi);
}

/** Menambahkan isi ke umpan balik yang sudah tampil. */
export function tambahKeUmpan(kotak, ...isi) {
  (kotak.querySelector('.umpan-isi') ?? kotak).append(...isi);
}
