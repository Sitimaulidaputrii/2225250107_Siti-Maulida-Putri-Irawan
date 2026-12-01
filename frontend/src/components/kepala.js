/**
 * Kepala halaman yang seragam untuk setiap "planet" (Materi, Contoh, Latihan, Progres):
 * tautan kembali ke peta galaksi, planet kecil sebagai penanda, judul, dan satu baris keterangan.
 */
import { el } from '../dom.js';
import { HUB } from '../views/beranda.js';

export function kepalaHalaman(hub, keterangan, { kembaliKe = '#/', teksKembali = 'Peta galaksi' } = {}) {
  const h = HUB[hub];
  return el('div', { class: 'kepala-halaman' },
    el('a', { href: kembaliKe, class: 'kembali' }, `← ${teksKembali}`),
    el('div', { class: 'kepala-halaman-baris' },
      el('span', { class: 'planet-menu-bola kecil', 'data-hub': hub, 'aria-hidden': 'true' }, h.ikon),
      el('div', {},
        el('h1', {}, h.judul),
        keterangan ? el('p', { class: 'redup' }, keterangan) : null)));
}
