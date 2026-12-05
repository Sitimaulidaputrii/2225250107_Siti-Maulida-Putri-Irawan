/**
 * Beranda "Galaxy Map" (dokumen 06 §6.3 W1):
 * satu planet utama (modul berikutnya) di tengah, empat planet menu di satu jalur orbit,
 * dan Sungi sebagai pendamping. Dekorasi hanya aksen; teks dibuat sesedikit mungkin.
 */
import { FITUR_GURU } from '../fitur.js';
import { el } from '../dom.js';
import { DAFTAR_MODUL } from '../modul.js';
import { ambilProgres } from '../penyimpanan.js';
import { ambilSesi } from '../api.js';
import { maskot } from '../components/maskot.js';
import { bukaPendamping } from '../components/pendamping.js';
import {
  bisaPromptInstal,
  mintaInstal,
  perangkatIOS,
  saatStatusInstalBerubah,
  sudahTerpasang,
} from '../instal.js';

/** Satu jalur orbit (persen terhadap peta). Planet menu diletakkan tepat di atasnya. */
const ORBIT = { cx: 50, cy: 50, rx: 37, ry: 35 };

/** Empat planet menu, searah jarum jam mulai kiri atas (sudut dalam derajat). */
export const HUB = {
  materi: { judul: 'Materi', ikon: '📘', href: '#/materi', sudut: -140 },
  contoh: { judul: 'Contoh', ikon: '🧩', href: '#/contoh', sudut: -40 },
  latihan: { judul: 'Latihan', ikon: '✏️', href: '#/berlatih', sudut: 40 },
  progres: { judul: 'Progres', ikon: '⭐', href: '#/progres', sudut: 140 },
};

export function posisiDiOrbit(sudut) {
  const r = (sudut * Math.PI) / 180;
  return { x: +(ORBIT.cx + ORBIT.rx * Math.cos(r)).toFixed(2), y: +(ORBIT.cy + ORBIT.ry * Math.sin(r)).toFixed(2) };
}

/** 'selesai' | 'sedang' | 'belum' */
export function statusModul(p) {
  if (p.total > 0 && p.selesai.length >= p.total) return 'selesai';
  return p.selesai.length > 0 ? 'sedang' : 'belum';
}

/** Persentase kemajuan keseluruhan (bagian selesai, rata-rata per modul). */
export function persenKemajuan(progres) {
  const tersedia = DAFTAR_MODUL.map((m, i) => [m, progres[i]]).filter(([m]) => m.tersedia);
  const jumlah = tersedia.reduce((n, [, p]) => n + (p.total ? Math.min(1, p.selesai.length / p.total) : 0), 0);
  return Math.round((jumlah / tersedia.length) * 100);
}

function kartuInstal() {
  const wadah = el('section', { class: 'kartu kartu-instal', 'aria-live': 'polite' });
  function perbarui() {
    if (sudahTerpasang()) {
      wadah.hidden = true;
    } else if (bisaPromptInstal()) {
      wadah.hidden = false;
      wadah.replaceChildren(
        el('span', { class: 'instal-ikon', 'aria-hidden': 'true' }, '📱'),
        el('p', {}, el('strong', {}, 'Pasang di HP-mu'), el('br'), 'Bisa dibuka tanpa internet.'),
        el('button', { class: 'tombol tombol-kecil', onclick: () => mintaInstal() }, 'Instal'));
    } else if (perangkatIOS()) {
      wadah.hidden = false;
      wadah.replaceChildren(el('p', {}, 'Untuk memasang di iPhone/iPad: ketuk ', el('strong', {}, 'Bagikan'),
        ' di Safari, lalu ', el('strong', {}, 'Tambahkan ke Layar Utama'), '.'));
    } else {
      wadah.hidden = true;
    }
  }
  perbarui();
  saatStatusInstalBerubah(perbarui);
  return wadah;
}

/** Cincin kemajuan di sekeliling planet utama (SVG, keliling = 100). */
function cincin(persen) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 36 36');
  svg.setAttribute('class', 'cincin-kemajuan');
  svg.setAttribute('aria-hidden', 'true');
  // Isi cincin tidak digambar saat 0% (ujung bulat akan tampil sebagai titik)
  for (const [kelas, panjang] of [['cincin-jalur', 100], ['cincin-isi', persen]].filter(([, n]) => n > 0)) {
    const c = document.createElementNS(ns, 'circle');
    c.setAttribute('cx', '18');
    c.setAttribute('cy', '18');
    c.setAttribute('r', '15.915'); // keliling ≈ 100
    c.setAttribute('pathLength', '100');
    c.setAttribute('class', kelas);
    c.setAttribute('stroke-dasharray', `${panjang} 100`);
    svg.append(c);
  }
  return svg;
}

function orbit() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('class', 'orbit');
  svg.setAttribute('aria-hidden', 'true');
  const e = document.createElementNS(ns, 'ellipse');
  Object.entries(ORBIT).forEach(([k, v]) => e.setAttribute(k, v));
  svg.append(e);
  return svg;
}

function planetUtama() {
  const tautan = el('a', { class: 'planet-utama', href: '#/materi', 'aria-label': 'Memuat…' });
  tautan.perbarui = (progres) => {
    const berikut = DAFTAR_MODUL.find((m, i) => m.tersedia && statusModul(progres[i]) !== 'selesai');
    const persen = persenKemajuan(progres);
    const mulai = !progres.some((p) => p.selesai.length);
    tautan.href = berikut ? `#/modul/${berikut.id}` : '#/berlatih';
    tautan.setAttribute('aria-label', berikut
      ? `${mulai ? 'Mulai' : 'Lanjutkan'} ${berikut.id} ${berikut.judul}. Kemajuan ${persen} persen.`
      : 'Semua modul selesai. Buka latihan.');
    tautan.replaceChildren(
      cincin(persen),
      el('span', { class: 'planet-utama-inti' },
        el('span', { class: 'planet-utama-label' }, berikut ? (mulai ? 'Mulai' : 'Lanjut') : 'Tuntas!'),
        el('span', { class: 'planet-utama-id' }, berikut ? berikut.id : '🏆'),
        el('span', { class: 'planet-utama-judul' }, berikut ? berikut.judul : 'Semua modul selesai')));
  };
  return tautan;
}

function planetMenu([kunci, h], i) {
  const { x, y } = posisiDiOrbit(h.sudut);
  return el('a', {
    class: 'planet-menu',
    href: h.href,
    'data-hub': kunci,
    style: `left:${x}%;top:${y}%;--urutan:${i}`,
  },
  el('span', { class: 'planet-menu-bola', 'aria-hidden': 'true' }, h.ikon),
  el('span', { class: 'planet-menu-label' }, h.judul));
}

function sungiPendamping() {
  const balon = el('span', { class: 'peta-sungi-balon' }, 'Butuh bantuan? Tanya aku!');
  return el('button', {
    type: 'button',
    class: 'peta-sungi',
    'aria-label': 'Sungi, pendamping belajar. Ketuk untuk bertanya.',
    onclick: () => {
      const tombol = document.getElementById('tombol-sungi');
      if (tombol && !tombol.hidden) bukaPendamping();
      else balon.textContent = 'Pilih planet untuk mulai menjelajah!';
    },
  }, maskot({ ekspresi: 'senang', ukuran: 56 }), balon);
}

export function beranda() {
  const judul = el('h1', {}, 'Halo! 👋');
  ambilSesi().then((s) => {
    if (s?.namaPanggilan) judul.textContent = `Halo, ${s.namaPanggilan}! 👋`;
  });
  const utama = planetUtama();
  utama.perbarui(DAFTAR_MODUL.map(() => ({ selesai: [], total: 0 })));
  Promise.all(DAFTAR_MODUL.map((m) => ambilProgres(m.id))).then(utama.perbarui);

  return el('div', { class: 'halaman beranda-galaksi' },
    el('header', { class: 'galaksi-sapaan' }, judul, el('p', { class: 'redup' }, 'Pilih planet untuk mulai menjelajah.')),
    el('nav', { class: 'peta-galaksi', 'aria-label': 'Peta galaksi' },
      orbit(),
      utama,
      ...Object.entries(HUB).map(planetMenu)),
    sungiPendamping(),
    kartuInstal(),
    el('p', { class: 'kaki' },
      el('a', { href: '#/pengaturan' }, '⚙️ Pengaturan'), ' · ',
      el('a', { href: '#/tentang' }, 'Tentang'),
      ...(FITUR_GURU ? [' · ', el('a', { href: '#/guru' }, 'Untuk guru')] : [])));
}
