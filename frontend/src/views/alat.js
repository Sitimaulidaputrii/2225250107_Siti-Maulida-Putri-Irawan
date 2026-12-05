/** Halaman alat: Latihan Bebas, Progresku, Pengaturan. */
import { FITUR_GURU } from '../fitur.js';
import { formIdentitas, kartuKirimHasil } from '../components/kirimHasil.js';
import { kepalaHalaman } from '../components/kepala.js';
import { planet } from '../components/planet.js';
import { latihan } from '../components/latihan.js';
import { el } from '../dom.js';
import { statusAwal } from '../engine/adaptif.js';
import { NAMA_KESALAHAN } from '../engine/diagnosis.js';
import { DAFTAR_MODUL } from '../modul.js';
import { ambilPengaturan, simpanPengaturan } from '../pengaturan.js';
import { ambilProgres, ambilSemuaPercobaan, ambilJurnal, ambilIdentitas } from '../penyimpanan.js';
import { muatKonten } from './modul.js';
import { bagianKelas } from './kelas.js';
import { sungiBerkata } from '../components/maskot.js';

const kembali = () => el('a', { href: '#/', class: 'kembali' }, '← Peta galaksi');

// ------------------------------------------------------------- latihan bebas

const LEVEL = [
  { level: 1, judul: 'Level 1', ringkas: 'Satu langkah' },
  { level: 2, judul: 'Level 2', ringkas: 'Dua langkah, pembagi positif' },
  { level: 3, judul: 'Level 3', ringkas: 'Pembagi negatif (tanda dibalik)' },
  { level: 4, judul: 'Level 4', ringkas: 'x di dua ruas, tanda kurung' },
];

export function latihanBebas(levelTeks) {
  const level = Number(levelTeks);
  if (!LEVEL.some((l) => l.level === level)) {
    return el('div', { class: 'halaman' },
      el('a', { href: '#/berlatih', class: 'kembali' }, '← Latihan'),
      el('h1', {}, 'Latihan Bebas'),
      el('p', { class: 'redup' }, 'Soal acak tanpa batas untuk menguji pemahamanmu. Pilih level:'),
      el('ul', { class: 'daftar-bagian' }, ...LEVEL.map((l) =>
        el('li', {}, el('a', { href: `#/latihan/${l.level}`, class: 'bagian' },
          el('span', { class: 'bagian-judul' }, l.judul), el('span', { class: 'alat-ringkas' }, l.ringkas))))));
  }
  return el('div', { class: 'halaman' },
    el('a', { href: '#/latihan', class: 'kembali' }, '← Pilih level'),
    el('h1', {}, `Latihan Bebas · Level ${level}`),
    latihan({
      status: { ...statusAwal(level), fase: 'mandiri' },
      pengaturan: { level },
      lewatiContoh: true,
      onSimpan: () => {},
      onTuntas: () => {},
      idModul: 'bebas',
    }));
}

// ------------------------------------------------------------------ progres

/** Modul untuk berlatih ulang menurut jenis kesalahan. */
const MODUL_PENGUATAN = { E1: 'M4', E2: 'M4', E3: 'M0', E4: 'M3', E5: 'M2', E6: 'M2', E7: 'M6', E8: 'M6' };

export function ringkasKesalahan(percobaan) {
  const hitung = {};
  for (const p of percobaan) if (!p.benar && p.kode && p.kode !== 'LAIN') hitung[p.kode] = (hitung[p.kode] ?? 0) + 1;
  return Object.entries(hitung).sort((a, b) => b[1] - a[1]);
}

export function progres() {
  const kepala = () => kepalaHalaman('progres', 'Jejak perjalanan belajarmu.');
  const wadah = el('div', { class: 'halaman' }, kepala(), el('p', { class: 'redup' }, 'Memuat…'));
  const tersedia = DAFTAR_MODUL.filter((m) => m.tersedia);
  Promise.all([
    Promise.all(tersedia.map((m) => Promise.all([muatKonten(m.id), ambilProgres(m.id)]))),
    ambilSemuaPercobaan(),
    ambilJurnal(),
  ]).then(([data, percobaan, jurnal]) => {
    const benar = percobaan.filter((p) => p.benar).length;
    const kesalahan = ringkasKesalahan(percobaan);
    wadah.replaceChildren(kepala(),
      FITUR_GURU ? null : kartuKirimHasil(),
      el('div', { class: 'kartu skor skor-progres' },
        el('span', { class: 'skor-ikon', 'aria-hidden': 'true' }, '⭐'),
        el('p', { class: 'skor-angka' }, `${benar} / ${percobaan.length}`),
        el('p', {}, 'jawaban benar dari semua percobaan')),
      el('h2', {}, 'Modul'),
      el('ul', { class: 'daftar-bagian' }, ...tersedia.map((m, i) => {
        const [konten, p] = data[i];
        const total = konten?.bagian.length ?? 0;
        const persen = total ? Math.round((p.selesai.length / total) * 100) : 0;
        const kuis = Object.values(p.kuis).map((k) => `${k.skor}%`).join(', ');
        return el('li', {}, el('a', { href: `#/modul/${m.id}`, class: `bagian progres-modul${persen === 100 ? ' tuntas' : ''}` },
          planet(m.id, { ukuran: 40 }),
          el('span', { class: 'bagian-judul' }, `${m.judul}${persen === 100 ? ' ⭐' : ''}`),
          el('span', { class: 'bilah', role: 'progressbar', 'aria-valuenow': String(persen), 'aria-valuemin': '0', 'aria-valuemax': '100' },
            el('span', { class: 'bilah-isi', style: `width:${persen}%` })),
          el('span', { class: 'alat-ringkas' }, `${p.selesai.length}/${total} bagian${kuis ? ` · kuis ${kuis}` : ''}`)));
      })),
      el('h2', {}, 'Yang perlu diperkuat'),
      kesalahan.length
        ? el('ul', { class: 'daftar-bagian' }, ...kesalahan.slice(0, 3).map(([kode, n]) =>
          el('li', {}, el('a', { href: `#/modul/${MODUL_PENGUATAN[kode]}`, class: 'bagian' },
            el('span', { class: 'bagian-judul' }, NAMA_KESALAHAN[kode]),
            el('span', { class: 'alat-ringkas' }, `${n}× · latih di ${MODUL_PENGUATAN[kode]}`)))))
        : sungiBerkata({ ekspresi: 'hore', ukuran: 56 }, el('p', {}, 'Belum ada pola kesalahan. Terus berlatih! 💪')),
      el('h2', {}, '📝 Jurnal refleksiku'),
      jurnal.length
        ? el('ul', { class: 'daftar-jurnal' }, ...jurnal.slice(-6).reverse().map((j) =>
          el('li', { class: 'kartu jurnal' },
            el('p', { class: 'jurnal-meta' }, `${j.modul} · ${new Date(j.waktu).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}`),
            el('p', { class: 'redup' }, j.pertanyaan),
            el('p', {}, j.teks))))
        : el('p', { class: 'redup' }, 'Jurnal muncul setelah kamu menyelesaikan satu modul.'));
  });
  return wadah;
}

// --------------------------------------------------------------- pengaturan

function grupPilihan(judul, opsi, nilai, onPilih) {
  const tombol = opsi.map(([v, label]) => el('button', {
    type: 'button',
    class: v === nilai ? 'pil aktif' : 'pil',
    'aria-pressed': String(v === nilai),
    onclick: () => {
      tombol.forEach((t) => { t.classList.toggle('aktif', t.dataset.v === v); t.setAttribute('aria-pressed', String(t.dataset.v === v)); });
      onPilih(v);
    },
  }, label));
  tombol.forEach((t, i) => (t.dataset.v = opsi[i][0]));
  return el('div', { class: 'grup-pengaturan' }, el('p', { class: 'garis-judul lebar' }, judul), el('div', { class: 'garis-baris' }, ...tombol));
}

export function pengaturan() {
  const wadah = el('div', { class: 'halaman' }, kembali(), el('h1', {}, 'Pengaturan'));
  ambilPengaturan().then((p) => {
    wadah.append(
      el('section', { class: 'kartu' },
        el('h2', {}, 'Tampilan'),
        grupPilihan('Ukuran huruf', [['normal', 'Normal'], ['besar', 'Besar'], ['sangat-besar', 'Sangat besar']], p.ukuranHuruf,
          (v) => simpanPengaturan({ ukuranHuruf: v })),
        grupPilihan('Tema', [['gelap', 'Biru malam'], ['terang', 'Terang'], ['sistem', 'Ikuti HP']], p.tema,
          (v) => simpanPengaturan({ tema: v })),
        grupPilihan('Animasi', [['normal', 'Normal'], ['kurangi', 'Kurangi']], p.kurangiAnimasi ? 'kurangi' : 'normal',
          (v) => simpanPengaturan({ kurangiAnimasi: v === 'kurangi' }))),
      FITUR_GURU
        ? bagianKelas()
        : kartuIdentitas());
  });
  return wadah;
}

/** Pengaturan (mode siswa): nama panggilan & kode kelas untuk berkas hasil. */
function kartuIdentitas() {
  const wadah = el('section', { class: 'kartu' });
  const tampil = async () => {
    const id = await ambilIdentitas();
    wadah.replaceChildren(
      el('h2', {}, 'Nama & kelas'),
      el('p', { class: 'redup' }, 'Kemajuan, jawaban, dan jurnalmu tersimpan di HP ini. Data hanya sampai ke gurumu bila kamu menekan "Kirim hasilku" di Progres.'),
      formIdentitas({ awal: id, onSimpan: () => tampil().then(() => wadah.append(el('p', { class: 'umpan umpan-benar' }, 'Tersimpan ✓'))) }));
  };
  tampil();
  return wadah;
}
