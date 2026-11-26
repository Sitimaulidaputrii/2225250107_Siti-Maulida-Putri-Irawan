/**
 * Maskot "Sungi", hamster matematika (SVG statis, tanpa animasi).
 *
 * Aturan pemakaian (dokumen 02 D09 & 06 §6.4): Sungi hanya muncul di sapaan beranda,
 * umpan balik, petunjuk, dan layar hasil — TIDAK di layar materi/contoh, agar tidak
 * menambah beban ekstrinsik (EL03, DS03). Ukurannya kecil dan tidak bergerak.
 *
 * Ekspresi:
 *   senang   — sapaan
 *   hore     — jawaban benar / tuntas
 *   semangat — jawaban belum tepat (menyemangati, tidak menyalahkan)
 *   mikir    — petunjuk
 */
import { el } from '../dom.js';

const WARNA = {
  bulu: '#F2B676',
  buluTua: '#E39A55',
  perut: '#FFF4E6',
  telingaDalam: '#F7B9B4',
  pipi: '#F79BB0',
  mata: '#2B2B3A',
  hidung: '#E07A86',
  kartu: '#FFFFFF',
  garisKartu: '#8DB8F2',
  tulisan: '#2D64D6',
  hijau: '#15803D',
};

const MATA = {
  biasa: `<circle cx="45" cy="57" r="5" fill="${WARNA.mata}"/><circle cx="75" cy="57" r="5" fill="${WARNA.mata}"/>
    <circle cx="46.6" cy="55.3" r="1.7" fill="#fff"/><circle cx="76.6" cy="55.3" r="1.7" fill="#fff"/>`,
  senyum: `<path d="M40 58 q5 -6 10 0" stroke="${WARNA.mata}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M70 58 q5 -6 10 0" stroke="${WARNA.mata}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  atas: `<circle cx="46" cy="55" r="5" fill="${WARNA.mata}"/><circle cx="76" cy="55" r="5" fill="${WARNA.mata}"/>
    <circle cx="47.4" cy="53" r="1.7" fill="#fff"/><circle cx="77.4" cy="53" r="1.7" fill="#fff"/>`,
};

const MULUT = {
  senyum: `<path d="M54 71 q6 5 12 0" stroke="${WARNA.mata}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
  lebar: `<path d="M53 69 q7 10 14 0 z" fill="${WARNA.mata}"/><path d="M57 73.5 q3 2 6 0" fill="${WARNA.pipi}"/>`,
  kecil: `<path d="M57 71.5 q3 2 6 0" stroke="${WARNA.mata}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
};

const ALIS_SEMANGAT = `<path d="M40 45 l9 3" stroke="${WARNA.buluTua}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M80 45 l-9 3" stroke="${WARNA.buluTua}" stroke-width="2.6" stroke-linecap="round"/>`;

/** Kartu kecil yang dipegang Sungi, berisi simbol. */
function kartu(simbol, warna = WARNA.tulisan) {
  return `<g>
    <rect x="43" y="83" width="34" height="24" rx="6" fill="${WARNA.kartu}" stroke="${WARNA.garisKartu}" stroke-width="2"/>
    <text x="60" y="100.5" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="800" font-size="17" fill="${warna}">${simbol}</text>
    <ellipse cx="43" cy="92" rx="6" ry="5" fill="${WARNA.buluTua}"/>
    <ellipse cx="77" cy="92" rx="6" ry="5" fill="${WARNA.buluTua}"/>
  </g>`;
}

const EKSPRESI = {
  senang: { mata: MATA.biasa, mulut: MULUT.senyum, tambahan: '', kartu: kartu('≥') },
  hore: { mata: MATA.senyum, mulut: MULUT.lebar, tambahan: '', kartu: kartu('✓', WARNA.hijau) },
  semangat: { mata: MATA.biasa, mulut: MULUT.senyum, tambahan: ALIS_SEMANGAT, kartu: kartu('↻') },
  mikir: {
    mata: MATA.atas,
    mulut: MULUT.kecil,
    tambahan: '',
    // satu tangan di dagu, kartu bertanda tanya di tangan lain
    kartu: `<g>
      <rect x="62" y="84" width="28" height="22" rx="6" fill="${WARNA.kartu}" stroke="${WARNA.garisKartu}" stroke-width="2"/>
      <text x="76" y="100" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="800" font-size="16" fill="${WARNA.tulisan}">?</text>
      <ellipse cx="89" cy="92" rx="6" ry="5" fill="${WARNA.buluTua}"/>
      <ellipse cx="30" cy="76" rx="6" ry="7" fill="${WARNA.buluTua}"/>
    </g>`,
  },
};

/** Teks SVG lengkap (dipakai juga untuk membuat ikon aplikasi). */
export function svgMaskot(ekspresi = 'senang') {
  const e = EKSPRESI[ekspresi] ?? EKSPRESI.senang;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <circle cx="33" cy="30" r="14" fill="${WARNA.buluTua}"/><circle cx="33" cy="31" r="8" fill="${WARNA.telingaDalam}"/>
  <circle cx="87" cy="30" r="14" fill="${WARNA.buluTua}"/><circle cx="87" cy="31" r="8" fill="${WARNA.telingaDalam}"/>
  <ellipse cx="60" cy="68" rx="45" ry="43" fill="${WARNA.bulu}"/>
  <ellipse cx="60" cy="80" rx="33" ry="28" fill="${WARNA.perut}"/>
  <path d="M52 36 q8 -6 16 0" stroke="${WARNA.buluTua}" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${e.tambahan}
  ${e.mata}
  <ellipse cx="35" cy="68" rx="7" ry="4.5" fill="${WARNA.pipi}" opacity="0.75"/>
  <ellipse cx="85" cy="68" rx="7" ry="4.5" fill="${WARNA.pipi}" opacity="0.75"/>
  <ellipse cx="60" cy="65" rx="3.4" ry="2.4" fill="${WARNA.hidung}"/>
  ${e.mulut}
  <g stroke="${WARNA.buluTua}" stroke-width="1.4" stroke-linecap="round" opacity="0.7">
    <path d="M26 64 l-10 -2"/><path d="M26 69 l-10 1"/><path d="M94 64 l10 -2"/><path d="M94 69 l10 1"/>
  </g>
  ${e.kartu}
</svg>`;
}

/**
 * Elemen maskot. Bersifat dekoratif (aria-hidden) karena pesan selalu ada dalam teks.
 * @param {{ekspresi?: string, ukuran?: number, kelas?: string}} p
 */
export function maskot({ ekspresi = 'senang', ukuran = 48, kelas = '' } = {}) {
  const wadah = el('span', { class: `maskot ${kelas}`.trim(), 'aria-hidden': 'true' });
  wadah.style.width = `${ukuran}px`;
  wadah.style.height = `${ukuran}px`;
  wadah.innerHTML = svgMaskot(ekspresi); // teks SVG tetap (bukan masukan pengguna) — aman
  return wadah;
}

/** Sungi dengan balon kata, mis. untuk sapaan dan petunjuk. */
export function sungiBerkata({ ekspresi = 'senang', ukuran = 56, kelas = '' }, ...isi) {
  return el('div', { class: `sungi-berkata ${kelas}`.trim() },
    maskot({ ekspresi, ukuran }),
    el('div', { class: 'balon' }, ...isi));
}
