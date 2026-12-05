/**
 * Rekap hasil siswa (mode khusus siswa, tanpa server) — untuk guru/peneliti.
 * Berkas dari siswa dibaca di browser ini saja; tidak ada yang diunggah atau disimpan.
 */
import { el } from '../dom.js';
import { NAMA_KESALAHAN } from '../engine/diagnosis.js';
import {
  bacaBerkas, csvPercobaan, csvSkala, distribusiKesalahan, gabungkan, ringkasBeban, ringkasSiswa,
} from '../rekap/berkas.js';

const persen = (x) => (x === null ? '–' : `${Math.round(x * 100)}%`);
const tanggal = (iso) => new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

function unduhTeks(teks, nama) {
  const a = el('a', { href: URL.createObjectURL(new Blob(['﻿' + teks], { type: 'text/csv;charset=utf-8' })), download: nama });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function grafik(distribusi) {
  const data = Object.entries(distribusi).sort((a, b) => b[1] - a[1]);
  if (!data.length) return el('p', { class: 'redup' }, 'Belum ada jawaban salah.');
  const maks = data[0][1];
  return el('div', { class: 'grafik', role: 'list' }, ...data.map(([kode, n]) =>
    el('div', { class: 'grafik-baris', role: 'listitem' },
      el('span', { class: 'grafik-label' }, `${kode} ${NAMA_KESALAHAN[kode] ?? ''}`),
      el('span', { class: 'grafik-bilah' }, el('span', { class: 'grafik-isi', style: `width:${(n / maks) * 100}%` })),
      el('span', { class: 'grafik-nilai' }, String(n)))));
}

export function rekap() {
  let berkas = []; // semua berkas sah yang sudah dimuat (sebelum digabung)
  let kelasDipilih = null;
  const galat = el('ul', { class: 'daftar-galat', 'aria-live': 'polite' });
  const hasil = el('div', { class: 'rekap-hasil' });

  async function muat(files) {
    galat.replaceChildren();
    for (const f of files) {
      try {
        berkas.push(bacaBerkas(await f.text()));
      } catch (e) {
        galat.append(el('li', {}, `${f.name}: ${e.message}`));
      }
    }
    render();
  }

  const input = el('input', { type: 'file', accept: '.json,application/json', multiple: true, class: 'sr-only', id: 'berkas-rekap' });
  input.addEventListener('change', () => muat([...input.files]).then(() => (input.value = '')));
  const zona = el('label', { class: 'zona-berkas', for: 'berkas-rekap' },
    el('span', { class: 'zona-ikon', 'aria-hidden': 'true' }, '📂'),
    el('strong', {}, 'Pilih berkas hasil siswa'),
    el('span', { class: 'redup' }, 'atau seret ke sini — boleh banyak sekaligus (berkas .json)'),
    input);
  zona.addEventListener('dragover', (e) => { e.preventDefault(); zona.classList.add('aktif'); });
  zona.addEventListener('dragleave', () => zona.classList.remove('aktif'));
  zona.addEventListener('drop', (e) => { e.preventDefault(); zona.classList.remove('aktif'); muat([...e.dataTransfer.files]); });

  function render() {
    const semua = gabungkan(berkas);
    if (!semua.length) {
      hasil.replaceChildren();
      return;
    }
    const daftarKelas = [...new Set(semua.map((b) => b.siswa.kelas))];
    if (!daftarKelas.includes(kelasDipilih)) kelasDipilih = daftarKelas.length === 1 ? daftarKelas[0] : null;
    const data = kelasDipilih ? semua.filter((b) => b.siswa.kelas === kelasDipilih) : semua;
    const ringkas = data.map(ringkasSiswa);
    const jumlah = ringkas.reduce((n, r) => n + r.jumlah, 0);
    const benar = data.reduce((n, b) => n + b.percobaan.filter((x) => x.benar).length, 0);
    const beban = ringkasBeban(data);
    const label = kelasDipilih ?? 'semua-kelas';

    hasil.replaceChildren(...[
      daftarKelas.length > 1
        ? el('div', { class: 'baris-pil' }, ...[null, ...daftarKelas].map((k) =>
          el('button', { type: 'button', class: k === kelasDipilih ? 'pil aktif' : 'pil', onclick: () => { kelasDipilih = k; render(); } }, k ?? 'Semua kelas')))
        : null,
      el('div', { class: 'rekap-angka' },
        el('div', { class: 'kartu' }, el('p', { class: 'skor-angka' }, String(data.length)), el('p', {}, 'siswa')),
        el('div', { class: 'kartu' }, el('p', { class: 'skor-angka' }, String(jumlah)), el('p', {}, 'jawaban')),
        el('div', { class: 'kartu' }, el('p', { class: 'skor-angka' }, persen(jumlah ? benar / jumlah : null)), el('p', {}, 'akurasi'))),
      el('h2', {}, 'Siswa'),
      el('div', { class: 'tabel-wadah' }, el('table', { class: 'tabel' },
        el('thead', {}, el('tr', {}, ...['Nama', 'Kode', 'Modul selesai', 'Level', 'Jawaban', 'Akurasi', 'Petunjuk', 'Kesalahan utama', 'Dikirim'].map((h) => el('th', {}, h)))),
        el('tbody', {}, ...ringkas.map((r) => el('tr', {},
          el('td', {}, r.nama), el('td', {}, r.kode), el('td', {}, `${r.modulSelesai}/7`), el('td', {}, r.levelTertinggi ? `L${r.levelTertinggi}` : '–'),
          el('td', {}, String(r.jumlah)), el('td', {}, persen(r.akurasi)), el('td', {}, String(r.petunjuk)),
          el('td', {}, r.kesalahanUtama ? `${r.kesalahanUtama} ${NAMA_KESALAHAN[r.kesalahanUtama] ?? ''}` : '–'),
          el('td', {}, tanggal(r.dikirim))))))),
      el('h2', {}, 'Distribusi kesalahan'),
      grafik(distribusiKesalahan(data)),
      beban.jumlahPaas || beban.jumlahLeppink
        ? el('section', {}, el('h2', {}, 'Beban kognitif'),
          beban.jumlahPaas ? el('p', {}, `Usaha mental (Paas, 1–9): rata-rata ${beban.paas.toFixed(2)} dari ${beban.jumlahPaas} isian.`) : null,
          beban.leppink ? el('p', {}, `Leppink (0–10): IL ${beban.leppink.IL?.toFixed(2) ?? '–'} · EL ${beban.leppink.EL?.toFixed(2) ?? '–'} · GL ${beban.leppink.GL?.toFixed(2) ?? '–'}`) : null)
        : null,
      el('h2', {}, 'Jurnal refleksi'),
      ...(data.some((b) => b.jurnal.length)
        ? data.filter((b) => b.jurnal.length).map((b) => el('details', { class: 'kartu jurnal-siswa' },
          el('summary', {}, `${b.siswa.nama} (${b.jurnal.length})`),
          ...b.jurnal.map((j) => el('div', { class: 'jurnal' },
            el('p', { class: 'jurnal-meta' }, `${j.modul} · ${tanggal(j.waktu)}`), el('p', { class: 'redup' }, j.pertanyaan), el('p', {}, j.teks)))))
        : [el('p', { class: 'redup' }, 'Belum ada jurnal.')]),
      el('h2', {}, 'Ekspor untuk analisis (anonim)'),
      el('p', { class: 'redup' }, 'CSV memakai kode pseudonim (bukan nama), dengan kolom yang sama seperti ekspor dasbor guru, sehingga bisa diolah dengan tools/analisis/analisis_data.py.'),
      el('div', { class: 'baris-tombol' },
        el('button', { type: 'button', class: 'tombol', onclick: () => unduhTeks(csvPercobaan(data), `${label}-percobaan.csv`) }, 'Jawaban siswa (CSV)'),
        el('button', { type: 'button', class: 'tombol tombol-kedua', onclick: () => unduhTeks(csvSkala(data), `${label}-skala.csv`) }, 'Beban kognitif (CSV)')),
      el('button', { type: 'button', class: 'tautan rekap-kosongkan', onclick: () => { berkas = []; kelasDipilih = null; render(); } }, 'Kosongkan rekap'),
    ].filter(Boolean)); // replaceChildren menampilkan null sebagai teks "null"
  }

  return el('div', { class: 'halaman halaman-lebar' },
    el('a', { href: '#/', class: 'kembali' }, '← Peta galaksi'),
    el('h1', {}, 'Rekap Hasil Siswa'),
    el('p', { class: 'redup' }, 'Untuk guru/peneliti. Muat berkas yang dikirim siswa lewat tombol "Kirim hasilku ke guru". Berkas hanya diolah di browser ini dan tidak diunggah ke mana pun.'),
    zona, galat, hasil);
}
