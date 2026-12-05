/**
 * Mode khusus siswa: identitas (nama panggilan + kode kelas) dan tombol "Kirim hasilku ke guru".
 * Berkas hasil dibagikan lewat menu Bagikan HP (WhatsApp, Drive, …) atau diunduh.
 */
import { el } from '../dom.js';
import { DAFTAR_MODUL } from '../modul.js';
import { simpanPengaturanKelas, KELAS_BAWAAN } from '../pengaturan.js';
import {
  ambil, ambilIdentitas, ambilIdPerangkat, ambilJurnal, ambilProgres, ambilSemuaPercobaan, ambilSemuaSkala, simpan, simpanIdentitas,
} from '../penyimpanan.js';
import { bacaKodeKelas, buatBerkasHasil, namaBerkas, validasiIdentitas } from '../rekap/berkas.js';

/** Menerapkan akhiran kode kelas (P = skala beban, T = tanpa Tanya Sungi). */
async function terapkanKodeKelas(kode) {
  const k = bacaKodeKelas(kode);
  await simpanPengaturanKelas({ ...KELAS_BAWAAN, skalaBeban: k.skalaBeban, pendampingAI: !k.tanpaSungi });
}

export function formIdentitas({ awal, onSimpan, labelSimpan = 'Simpan' }) {
  const nama = el('input', { class: 'isian', maxlength: '20', autocomplete: 'nickname', value: awal?.nama ?? '' });
  const kode = el('input', { class: 'isian', maxlength: '13', autocapitalize: 'characters', value: awal?.kode ?? '', placeholder: 'mis. IXA' });
  const pesan = el('p', { class: 'papan-pesan', role: 'status' });
  const form = el('form', {
    class: 'form-identitas',
    onsubmit: async (e) => {
      e.preventDefault();
      const data = { nama: nama.value.trim(), kode: kode.value.trim().toUpperCase() };
      const galat = validasiIdentitas(data);
      pesan.textContent = galat ?? '';
      if (galat) return;
      await simpanIdentitas(data);
      await terapkanKodeKelas(data.kode);
      onSimpan(data);
    },
  },
  el('label', { class: 'label-isian' }, el('span', {}, 'Nama panggilan'), nama),
  el('label', { class: 'label-isian' }, el('span', {}, 'Kode kelas (dari gurumu)'), kode),
  pesan,
  el('button', { type: 'submit', class: 'tombol' }, labelSimpan));
  return form;
}

async function susunBerkas(identitas) {
  const [idPerangkat, progresList, percobaan, skala, jurnal] = await Promise.all([
    ambilIdPerangkat(),
    Promise.all(DAFTAR_MODUL.map((m) => ambilProgres(m.id))),
    ambilSemuaPercobaan(),
    ambilSemuaSkala(),
    ambilJurnal(),
  ]);
  const progres = Object.fromEntries(DAFTAR_MODUL.map((m, i) => [m.id, progresList[i]]));
  return buatBerkasHasil({ identitas, idPerangkat, progres, percobaan, skala, jurnal, versiAplikasi: __VERSI_APLIKASI__ });
}

function unduh(berkas) {
  const blob = new Blob([JSON.stringify(berkas)], { type: 'application/json' });
  const a = el('a', { href: URL.createObjectURL(blob), download: namaBerkas(berkas) });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/** Membagikan berkas lewat menu Bagikan HP; bila tidak didukung, mengunduhnya. */
async function bagikan(berkas) {
  const nama = namaBerkas(berkas);
  const file = new File([JSON.stringify(berkas)], nama, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Hasil belajar PtLSV Space', text: `Hasil belajar ${berkas.siswa.nama} (${berkas.siswa.kelas})` });
      return 'dibagikan';
    } catch (e) {
      if (e.name === 'AbortError') return 'batal';
    }
  }
  unduh(berkas);
  return 'diunduh';
}

export function kartuKirimHasil() {
  const wadah = el('section', { class: 'kartu kirim-hasil' });

  async function render() {
    const identitas = await ambilIdentitas();
    if (!identitas) {
      wadah.replaceChildren(
        el('h2', {}, '📤 Kirim hasilku ke guru'),
        el('p', { class: 'redup' }, 'Isi dulu nama panggilan dan kode kelas dari gurumu.'),
        formIdentitas({ onSimpan: render, labelSimpan: 'Lanjut' }));
      return;
    }
    const terakhir = await ambil('terakhirKirim', null);
    const status = el('p', { class: 'redup', 'aria-live': 'polite' },
      terakhir ? `Terakhir dikirim: ${new Date(terakhir).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}` : 'Belum pernah dikirim.');
    const kirim = async (cara) => {
      const berkas = await susunBerkas(identitas);
      const hasil = cara === 'unduh' ? (unduh(berkas), 'diunduh') : await bagikan(berkas);
      if (hasil === 'batal') return;
      await simpan('terakhirKirim', berkas.dibuat);
      status.textContent = hasil === 'dibagikan'
        ? 'Terkirim! Terima kasih. 🎉'
        : `Berkas "${namaBerkas(berkas)}" sudah diunduh. Kirim berkas itu ke gurumu lewat WhatsApp atau Drive.`;
    };
    wadah.replaceChildren(
      el('h2', {}, '📤 Kirim hasilku ke guru'),
      el('p', {}, el('strong', {}, identitas.nama), ` · Kelas ${bacaKodeKelas(identitas.kode)?.kelas ?? identitas.kode} `,
        el('button', { type: 'button', class: 'tautan', onclick: () => ubah(identitas) }, 'Ubah')),
      el('p', { class: 'redup' }, 'Berisi kemajuan, jawaban latihan, dan jurnal refleksimu. Kirim di akhir setiap pertemuan.'),
      el('div', { class: 'baris-tombol' },
        el('button', { type: 'button', class: 'tombol', onclick: () => kirim('bagikan') }, 'Kirim hasilku'),
        el('button', { type: 'button', class: 'tombol tombol-kedua', onclick: () => kirim('unduh') }, 'Unduh berkas')),
      status);
  }

  function ubah(identitas) {
    wadah.replaceChildren(el('h2', {}, 'Ubah nama & kelas'), formIdentitas({ awal: identitas, onSimpan: render }));
  }

  render();
  return wadah;
}
