/**
 * Halaman planet menu: Materi, Contoh, Latihan. Tata letak sama di semua halaman:
 * kepala (planet kecil + judul + satu baris), lalu daftar kartu yang rapi.
 */
import { el } from '../dom.js';
import { DAFTAR_MODUL } from '../modul.js';
import { ambilProgres } from '../penyimpanan.js';
import { kepalaHalaman } from '../components/kepala.js';
import { planet } from '../components/planet.js';
import { muatKonten } from './modul.js';
import { statusModul } from './beranda.js';

const TANDA_STATUS = { selesai: '✓ Selesai', sedang: 'Sedang', belum: '' };
const ARIA_STATUS = { selesai: 'selesai', sedang: 'sedang dipelajari', belum: 'belum dimulai' };

function kartuAlat({ href, ikon, judul, ringkas }) {
  return el('a', { href, class: 'kartu-alat' },
    el('span', { class: 'kartu-alat-ikon', 'aria-hidden': 'true' }, ikon),
    el('span', { class: 'modul-teks' },
      el('span', { class: 'modul-judul' }, judul),
      el('span', { class: 'modul-ringkas' }, ringkas)),
    el('span', { class: 'kartu-alat-panah', 'aria-hidden': 'true' }, '→'));
}

// ------------------------------------------------------------------ Materi: rute modul

export function materi() {
  const daftar = el('ol', { class: 'daftar-modul' });
  const render = (progres) => {
    const berikut = DAFTAR_MODUL.find((m, i) => m.tersedia && statusModul(progres[i]) !== 'selesai');
    daftar.replaceChildren(...DAFTAR_MODUL.map((m, i) => {
      const status = m.tersedia ? statusModul(progres[i]) : 'belum';
      const diSini = m === berikut;
      return el('li', {},
        el('a', {
          href: `#/modul/${m.id}`,
          class: ['modul', !m.tersedia && 'segera', diSini && 'di-sini'].filter(Boolean).join(' '),
          'aria-label': `${m.id} ${m.judul}, ${m.tersedia ? ARIA_STATUS[status] : 'segera hadir'}${diSini ? ', berikutnya' : ''}`,
        },
        planet(m.id, { status: diSini ? 'berikutnya' : status }),
        el('span', { class: 'modul-teks' },
          el('span', { class: 'modul-judul' }, m.judul),
          el('span', { class: 'modul-ringkas' }, m.ringkas)),
        el('span', { class: `modul-status ${diSini ? 'berikutnya' : status}`, 'aria-hidden': 'true' }, diSini ? 'Berikutnya' : TANDA_STATUS[status])));
    }));
  };
  render(DAFTAR_MODUL.map(() => ({ selesai: [], total: 0 })));
  Promise.all(DAFTAR_MODUL.map((m) => ambilProgres(m.id))).then(render);

  return el('div', { class: 'halaman' },
    kepalaHalaman('materi', 'Tujuh modul, dari prasyarat sampai soal cerita.'),
    daftar,
    el('h2', {}, 'Eksperimen'),
    kartuAlat({ href: '#/lab', ikon: '🔬', judul: 'Lab Garis Bilangan', ringkas: 'Coba sendiri: kapan tanda dibalik?' }));
}

// ------------------------------------------------------------------ Contoh & Latihan: bagian dari semua modul

async function bagianPerModul(jenis) {
  const tersedia = DAFTAR_MODUL.filter((m) => m.tersedia);
  const data = await Promise.all(tersedia.map((m) => Promise.all([muatKonten(m.id), ambilProgres(m.id)])));
  return tersedia.map((m, i) => {
    const [konten, p] = data[i];
    const bagian = (konten?.bagian ?? [])
      .map((b, indeks) => ({ ...b, indeks, selesai: p.selesai.includes(indeks) }))
      .filter((b) => jenis.includes(b.jenis));
    return { modul: m, bagian };
  }).filter((g) => g.bagian.length);
}

const IKON = { contoh: '🧩', pasangan: '⚖️', contohCerita: '📖', latihan: '✏️', kuis: '✅' };

function daftarBagian(jenis, kosong) {
  const wadah = el('div', { class: 'grup-bagian' }, el('p', { class: 'redup' }, 'Memuat…'));
  bagianPerModul(jenis).then((grup) => {
    wadah.replaceChildren(...(grup.length ? grup.map(({ modul: m, bagian }) =>
      el('section', { class: 'grup' },
        el('h2', { class: 'grup-judul' }, planet(m.id, { ukuran: 28 }), m.judul),
        el('ul', { class: 'daftar-bagian' }, ...bagian.map((b) =>
          el('li', {}, el('a', { href: `#/modul/${m.id}/${b.indeks}`, class: b.selesai ? 'bagian selesai' : 'bagian' },
            el('span', { class: 'bagian-ikon', 'aria-hidden': 'true' }, IKON[b.jenis] ?? '•'),
            el('span', { class: 'bagian-judul' }, b.judul),
            el('span', { class: 'bagian-status' }, b.selesai ? '✓' : ''))))))) : [el('p', { class: 'redup' }, kosong)]));
  });
  return wadah;
}

export function contoh() {
  return el('div', { class: 'halaman' },
    kepalaHalaman('contoh', 'Contoh langkah demi langkah dari setiap modul.'),
    daftarBagian(['contoh', 'pasangan', 'contohCerita'], 'Belum ada contoh.'));
}

export function berlatih() {
  return el('div', { class: 'halaman' },
    kepalaHalaman('latihan', 'Latihan bertahap dan Cek Cepat setiap modul.'),
    kartuAlat({ href: '#/latihan', ikon: '🎯', judul: 'Latihan Bebas', ringkas: 'Soal acak tanpa batas, pilih levelnya' }),
    daftarBagian(['latihan', 'kuis'], 'Belum ada latihan.'));
}
