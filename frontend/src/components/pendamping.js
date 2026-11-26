/**
 * "Tanya Sungi" — pendamping AI (dokumen 02 D22, dokumen 06 §6.4).
 *
 * - Dibuka dari tombol 💬 di bilah atas; muncul hanya bila server mengaktifkannya
 *   dan guru tidak mematikannya untuk kelas siswa.
 * - Soal yang sedang dikerjakan ditampilkan di atas percakapan agar siswa tidak perlu
 *   mengingatnya (menghindari split-attention).
 * - Sungi membimbing satu langkah, tidak memberi jawaban akhir soal yang sedang dikerjakan.
 * - Jawaban ditampilkan sebagai teks biasa (textContent) — tidak pernah sebagai HTML.
 * - Riwayat hanya disimpan di memori dan dimulai ulang saat soal berganti.
 */
import { el } from '../dom.js';
import { ambilSesi, GalatApi, panggil } from '../api.js';
import { ambilPengaturanKelas } from '../pengaturan.js';
import { ambilKonteks, dengarKonteks } from '../pendamping/konteks.js';
import { tampilMatematika } from '../ui/matematika.js';
import { maskot } from './maskot.js';

const PANJANG_MAKS = 300;
const RIWAYAT_DIKIRIM = 6;

let dialog = null;
let riwayat = []; // { peran: 'siswa' | 'sungi', teks }
let soalRiwayat = null;
let sedangMenunggu = false;
let ui = null;

function saranPertanyaan(k) {
  if (k.soal && !k.sudahSelesai) return ['Aku harus mulai dari mana?', 'Kapan tandanya dibalik?', 'Aku bingung langkah berikutnya'];
  if (k.soal) return ['Kenapa tandanya dibalik?', 'Di soal lain, kapan aturan ini berlaku?', 'Bagaimana cara mengujinya?'];
  return ['Kapan tanda harus dibalik?', 'Apa bedanya < dan ≤?', 'Bulatan terbuka itu apa?'];
}

function gelembung(peran, teks) {
  return el('li', { class: `obrolan-pesan obrolan-${peran}` },
    el('span', { class: 'obrolan-pengirim' }, peran === 'siswa' ? 'Kamu' : 'Sungi'),
    el('p', {}, teks));
}

function renderKonteks() {
  const k = ambilKonteks();
  ui.konteks.replaceChildren();
  ui.konteks.hidden = !k.soal;
  if (k.soal) {
    ui.konteks.append(el('span', { class: 'redup' }, k.sudahSelesai ? 'Soal tadi: ' : 'Soal yang kamu kerjakan: '), tampilMatematika(k.soal));
  }
  ui.saran.replaceChildren(...saranPertanyaan(k).map((s) =>
    el('button', { type: 'button', class: 'pil', onclick: () => kirim(s) }, s)));
}

function renderRiwayat() {
  const butir = riwayat.map((r) => gelembung(r.peran, r.teks));
  if (!riwayat.length) {
    butir.push(gelembung('sungi', 'Hai! Aku Sungi. Tanyakan apa saja tentang pertidaksamaan. Aku akan membantumu selangkah demi selangkah, tapi jawabannya tetap kamu yang temukan, ya!'));
  }
  if (sedangMenunggu) butir.push(el('li', { class: 'obrolan-pesan obrolan-sungi obrolan-menunggu' }, el('p', {}, 'Sungi sedang berpikir…')));
  ui.daftar.replaceChildren(...butir);
  ui.daftar.lastElementChild?.scrollIntoView({ block: 'nearest' });
  const luring = !navigator.onLine;
  const kuis = !!ambilKonteks().kuis;
  ui.luring.hidden = !luring || kuis;
  ui.kuis.hidden = !kuis;
  ui.form.hidden = kuis;
  ui.masukan.disabled = sedangMenunggu || luring;
  ui.tombolKirim.disabled = sedangMenunggu || luring;
  ui.saran.hidden = sedangMenunggu || luring || kuis || riwayat.length > 0;
}

async function kirim(teks) {
  const pesan = teks.trim().slice(0, PANJANG_MAKS);
  if (!pesan || sedangMenunggu) return;
  const dikirim = riwayat.slice(-RIWAYAT_DIKIRIM);
  riwayat.push({ peran: 'siswa', teks: pesan });
  ui.masukan.value = '';
  sedangMenunggu = true;
  renderRiwayat();
  try {
    const sesi = await ambilSesi();
    const r = await panggil('/pendamping/tanya', {
      metode: 'POST',
      token: sesi?.token ?? undefined,
      isi: { pesan, riwayat: dikirim, konteks: konteksUntukServer() },
    });
    riwayat.push({ peran: 'sungi', teks: r.jawaban });
    window.dispatchEvent(new CustomEvent('tanya-sungi')); // dapat dicatat sebagai penggunaan bantuan
  } catch (e) {
    riwayat.push({ peran: 'sungi', teks: e instanceof GalatApi ? e.message : 'Maaf, Sungi sedang tidak bisa menjawab.' });
  } finally {
    sedangMenunggu = false;
    renderRiwayat();
    ui.masukan.focus({ preventScroll: true });
  }
}

/** Hanya field yang dikenal server; tanpa data pribadi. */
function konteksUntukServer() {
  const { halaman, modul, judul, bagian, soal, jawaban, langkah, sudahSelesai, salahTerakhir } = ambilKonteks();
  return Object.fromEntries(Object.entries({ halaman, modul, judul, bagian, soal, jawaban, langkah, sudahSelesai, salahTerakhir })
    .filter(([, v]) => v !== undefined && v !== null && v !== ''));
}

function buatDialog() {
  const masukan = el('input', {
    type: 'text',
    class: 'isian',
    maxlength: String(PANJANG_MAKS),
    placeholder: 'Tulis pertanyaanmu…',
    'aria-label': 'Pertanyaan untuk Sungi',
    enterkeyhint: 'send',
  });
  const tombolKirim = el('button', { type: 'submit', class: 'tombol' }, 'Kirim');
  const form = el('form', { class: 'obrolan-form', onsubmit: (e) => { e.preventDefault(); kirim(masukan.value); } }, masukan, tombolKirim);
  ui = {
    masukan,
    tombolKirim,
    konteks: el('p', { class: 'obrolan-konteks' }),
    daftar: el('ol', { class: 'obrolan-daftar', 'aria-live': 'polite' }),
    saran: el('div', { class: 'obrolan-saran' }),
    luring: el('p', { class: 'obrolan-luring', hidden: true }, 'Sungi butuh internet untuk mengobrol. Sementara itu, kamu bisa membuka Kartu Aturan (tombol ?).'),
    kuis: el('p', { class: 'obrolan-luring', hidden: true }, 'Saat Cek Cepat, Sungi istirahat dulu supaya kamu bisa melihat kemampuanmu sendiri. Setelah selesai, tanya Sungi lagi, ya!'),
    form,
  };
  dialog = el('dialog', { class: 'pendamping', 'aria-label': 'Tanya Sungi' },
    el('div', { class: 'obrolan-kepala' },
      maskot({ ekspresi: 'senang', ukuran: 40 }),
      el('h2', { tabindex: '-1' }, 'Tanya Sungi'),
      el('button', { type: 'button', class: 'tombol-ikon', 'aria-label': 'Tutup', onclick: () => dialog.close() }, '✕')),
    el('p', { class: 'obrolan-catatan' }, 'Sungi memakai kecerdasan buatan dan kadang bisa keliru. Kalau ragu, cek Kartu Aturan atau tanya gurumu.'),
    ui.konteks,
    ui.daftar,
    ui.saran,
    ui.luring,
    ui.kuis,
    form);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  window.addEventListener('online', renderRiwayat);
  window.addEventListener('offline', renderRiwayat);
  document.body.append(dialog);
}

export function bukaPendamping() {
  if (!dialog) buatDialog();
  const k = ambilKonteks();
  if ((k.soal ?? null) !== soalRiwayat) {
    riwayat = []; // soal berganti → mulai percakapan baru
    soalRiwayat = k.soal ?? null;
  }
  renderKonteks();
  renderRiwayat();
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  dialog.querySelector('h2')?.focus({ preventScroll: true });
}

/** Menampilkan tombol 💬 bila fitur aktif di server & tidak dimatikan guru. */
export async function siapkanPendamping(tombol) {
  tombol.addEventListener('click', bukaPendamping);
  const perbarui = async () => {
    let aktifServer = false;
    try {
      aktifServer = (await panggil('/pendamping/status')).aktif === true;
    } catch {
      aktifServer = simpanLokal('pendamping-aktif') === '1'; // luring: pakai status terakhir
    }
    simpanLokal('pendamping-aktif', aktifServer ? '1' : '0');
    const { pendampingAI } = await ambilPengaturanKelas();
    tombol.hidden = !(aktifServer && pendampingAI);
  };
  await perbarui();
  window.addEventListener('online', perbarui);
  window.addEventListener('pengaturan-kelas', perbarui);
  dengarKonteks(() => {
    if (dialog?.open) {
      renderKonteks();
      renderRiwayat();
    }
  });
}

function simpanLokal(kunci, nilai) {
  try {
    if (nilai === undefined) return localStorage.getItem(kunci);
    localStorage.setItem(kunci, nilai);
  } catch { /* penyimpanan diblokir: abaikan */ }
  return null;
}
