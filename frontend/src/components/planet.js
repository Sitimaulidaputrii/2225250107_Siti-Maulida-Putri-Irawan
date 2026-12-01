/**
 * Lencana "planet" untuk setiap modul (tema PtLSV Space).
 * Warnanya hanya penanda navigasi di beranda & Progresku — tidak dipakai di layar materi,
 * sehingga tidak bertabrakan dengan warna bermakna matematika (dokumen 06 §6.4).
 */
import { el } from '../dom.js';

export function planet(idModul, { ukuran = 48, label = idModul, status } = {}) {
  return el('span', {
    class: 'planet',
    'data-modul': idModul,
    'data-status': status,
    'aria-hidden': 'true',
    style: `--ukuran-planet:${ukuran}px`,
  }, label);
}
