import { el } from '../dom.js';
import { DAFTAR_MODUL } from '../modul.js';
import { ambilProgres } from '../penyimpanan.js';
import { ambilSesi } from '../api.js';
import { sungiBerkata } from '../components/maskot.js';
import { planet } from '../components/planet.js';
import {
  bisaPromptInstal,
  mintaInstal,
  perangkatIOS,
  saatStatusInstalBerubah,
  sudahTerpasang,
} from '../instal.js';

function kartuInstal() {
  const wadah = el('section', { class: 'kartu kartu-instal', 'aria-live': 'polite' });

  function perbarui() {
    if (sudahTerpasang()) {
      wadah.hidden = true;
      return;
    }
    if (bisaPromptInstal()) {
      wadah.hidden = false;
      wadah.replaceChildren(
        el('span', { class: 'instal-ikon', 'aria-hidden': 'true' }, '📱'),
        el('p', {}, el('strong', {}, 'Pasang di HP-mu'), el('br'), 'Bisa dibuka seperti aplikasi, juga tanpa internet.'),
        el('button', { class: 'tombol tombol-kecil', onclick: () => mintaInstal() }, 'Instal'),
      );
    } else if (perangkatIOS()) {
      wadah.hidden = false;
      wadah.replaceChildren(
        el('p', {}, 'Untuk memasang di iPhone/iPad: ketuk ikon ', el('strong', {}, 'Bagikan'),
          ' di Safari, lalu pilih ', el('strong', {}, 'Tambahkan ke Layar Utama'), '.'),
      );
    } else {
      wadah.hidden = true;
    }
  }

  perbarui();
  saatStatusInstalBerubah(perbarui);
  return wadah;
}

/** 'selesai' | 'sedang' | 'belum' */
function statusModul(p) {
  if (p.total > 0 && p.selesai.length >= p.total) return 'selesai';
  return p.selesai.length > 0 ? 'sedang' : 'belum';
}

const ALAT = [
  { href: '#/lab', ikon: '🔬', warna: 'mint', judul: 'Lab Garis Bilangan', ringkas: 'Coba sendiri: kapan tanda dibalik?' },
  { href: '#/latihan', ikon: '🎯', warna: 'peach', judul: 'Latihan Bebas', ringkas: 'Soal acak tanpa batas' },
  { href: '#/progres', ikon: '📈', warna: 'lavender', judul: 'Progresku', ringkas: 'Kemajuan & yang perlu diperkuat' },
  { href: '#/pengaturan', ikon: '⚙️', warna: 'biru', judul: 'Pengaturan', ringkas: 'Tampilan & gabung kelas' },
];

const TANDA_STATUS = { selesai: '✓ Selesai', sedang: 'Sedang', belum: '' };
const ARIA_STATUS = { selesai: 'selesai', sedang: 'sedang dipelajari', belum: 'belum dimulai' };

/** Kartu sapaan: Sungi + balon kata + kemajuan keseluruhan. */
function kartuSapaan() {
  const judul = el('h1', {}, 'Halo! 👋');
  const kemajuan = el('div', { class: 'kemajuan-total' });
  ambilSesi().then((s) => {
    if (s?.namaPanggilan) judul.textContent = `Halo, ${s.namaPanggilan}! 👋`;
  });
  const sapaan = el('section', { class: 'sapaan' },
    judul,
    sungiBerkata({ ekspresi: 'senang', ukuran: 76 },
      el('p', {}, el('strong', {}, 'Aku Sungi!'), ' Yuk belajar pertidaksamaan, selangkah demi selangkah.')),
    kemajuan);

  sapaan.perbaruiKemajuan = (progres) => {
    const tersedia = DAFTAR_MODUL.map((m, i) => [m, progres[i]]).filter(([m]) => m.tersedia);
    const selesai = tersedia.filter(([, p]) => statusModul(p) === 'selesai').length;
    const bagian = tersedia.reduce((n, [, p]) => n + (p.total ? Math.min(1, p.selesai.length / p.total) : 0), 0);
    const persen = Math.round((bagian / tersedia.length) * 100);
    kemajuan.replaceChildren(
      el('span', { class: 'bilah', role: 'progressbar', 'aria-label': 'Kemajuan belajar', 'aria-valuenow': String(persen), 'aria-valuemin': '0', 'aria-valuemax': '100' },
        el('span', { class: 'bilah-isi', style: `width:${persen}%` })),
      el('p', {}, `${selesai} dari ${tersedia.length} modul selesai`));
  };
  return sapaan;
}

export function beranda() {
  const lanjutkan = el('div', {});
  const daftar = el('ol', { class: 'daftar-modul' });
  const sapaan = kartuSapaan();

  function render(progres) {
    sapaan.perbaruiKemajuan(progres);
    const berikut = DAFTAR_MODUL.find((m, i) => m.tersedia && statusModul(progres[i]) !== 'selesai');
    daftar.replaceChildren(...DAFTAR_MODUL.map((m, i) => {
      const status = m.tersedia ? statusModul(progres[i]) : 'belum';
      const diSini = m === berikut;
      const kelas = ['modul', m.fokus && 'fokus', !m.tersedia && 'segera', diSini && 'di-sini', status === 'selesai' && 'tuntas'];
      return el('li', {},
        el('a', {
          href: `#/modul/${m.id}`,
          class: kelas.filter(Boolean).join(' '),
          'aria-label': `${m.id} ${m.judul}, ${m.tersedia ? ARIA_STATUS[status] : 'segera hadir'}${diSini ? ', berikutnya' : ''}`,
        },
        planet(m.id),
        el('span', { class: 'modul-teks' },
          el('span', { class: 'modul-judul' }, m.judul),
          el('span', { class: 'modul-ringkas' }, m.tersedia ? m.ringkas : `${m.ringkas} · segera hadir`)),
        diSini
          ? el('span', { class: 'modul-status berikutnya', 'aria-hidden': 'true' }, '🚀')
          : el('span', { class: `modul-status ${status}`, 'aria-hidden': 'true' }, TANDA_STATUS[status])));
    }));

    lanjutkan.replaceChildren(berikut
      ? el('section', { class: 'kartu-lanjut' },
        el('div', { class: 'kartu-lanjut-teks' },
          el('p', { class: 'kartu-lanjut-label' }, progres.some((p) => p.selesai.length) ? 'Lanjutkan perjalananmu' : 'Mulai perjalananmu'),
          el('p', { class: 'kartu-lanjut-judul' }, `${berikut.id} · ${berikut.judul}`),
          el('p', { class: 'kartu-lanjut-ringkas' }, berikut.ringkas),
          el('a', { href: `#/modul/${berikut.id}`, class: 'tombol tombol-putih' }, 'Ayo mulai 🚀')),
        planet(berikut.id, { ukuran: 76 }))
      : el('section', { class: 'kartu' },
        sungiBerkata({ ekspresi: 'hore', ukuran: 56 }, el('p', {}, 'Hebat! Semua modul sudah selesai. 🎉 Coba Latihan Bebas untuk terus berlatih.'))));
  }

  render(DAFTAR_MODUL.map(() => ({ selesai: [], total: 0 })));
  Promise.all(DAFTAR_MODUL.map((m) => ambilProgres(m.id))).then(render);

  return el('div', { class: 'halaman' },
    sapaan,
    kartuInstal(),
    lanjutkan,
    el('h2', {}, 'Modul'),
    daftar,
    el('h2', {}, 'Alat'),
    el('ul', { class: 'daftar-alat' }, ...ALAT.map((a) =>
      el('li', {}, el('a', { href: a.href, class: 'alat' },
        el('span', { class: `alat-ikon warna-${a.warna}`, 'aria-hidden': 'true' }, a.ikon),
        el('span', { class: 'alat-judul' }, a.judul),
        el('span', { class: 'alat-ringkas' }, a.ringkas))))),
    el('p', { class: 'kaki' },
      el('a', { href: '#/tentang' }, 'Tentang aplikasi'), ' · ',
      el('a', { href: '#/guru' }, 'Untuk guru')),
  );
}
