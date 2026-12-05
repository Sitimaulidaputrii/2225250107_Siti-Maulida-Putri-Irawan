/**
 * Berkas hasil belajar (mode khusus siswa, tanpa server) — dokumen 09 §9.x & dokumen 10.
 *
 * Alur: siswa menekan "Kirim hasilku ke guru" → aplikasi membuat berkas JSON berisi seluruh
 * catatan di HP (kumulatif) → dikirim lewat WhatsApp/Drive/unduh → guru memuat semua berkas di
 * halaman #/rekap → rekap & CSV dibuat di browser guru (tidak diunggah ke mana pun).
 *
 * Kolom CSV SAMA dengan ekspor dasbor guru (backend/app/routers/guru.py) agar
 * tools/analisis/analisis_data.py tetap dapat dipakai. CSV memakai kode pseudonim, bukan nama.
 */
import { DAFTAR_MODUL } from '../modul.js';

export const FORMAT = 'ptlsv-hasil';
export const VERSI_FORMAT = 1;

export const KOLOM_PERCOBAAN = ['kode_siswa', 'modul', 'soal', 'level', 'fase', 'benar', 'kode_kesalahan', 'pakai_petunjuk', 'waktu'];
export const KOLOM_SKALA = ['kode_siswa', 'aktivitas', 'jenis', 'item', 'skor', 'waktu'];

// ------------------------------------------------------------------ identitas & kode kelas

/**
 * Kode kelas dari guru, mis. "IXA", "IXA-P", "IXB-PT".
 * Akhiran setelah "-": P = tampilkan skala beban kognitif (Paas & Leppink),
 *                       T = tanpa Tanya Sungi (mis. kelas kontrol).
 */
export function bacaKodeKelas(teks) {
  const kode = String(teks ?? '').trim().toUpperCase().replace(/\s+/g, '');
  const m = kode.match(/^([A-Z0-9]{2,10})(?:-([PT]{1,2}))?$/);
  if (!m) return null;
  const tanda = m[2] ?? '';
  return { kode, kelas: m[1], skalaBeban: tanda.includes('P'), tanpaSungi: tanda.includes('T') };
}

export function validasiIdentitas({ nama, kode }) {
  const n = String(nama ?? '').trim();
  if (n.length < 2 || n.length > 20) return 'Nama panggilan 2–20 huruf.';
  if (!bacaKodeKelas(kode)) return 'Kode kelas 2–10 huruf/angka dari gurumu, mis. IXA atau IXA-P.';
  return null;
}

/** Hash FNV-1a 32-bit (deterministik, cukup untuk membuat kode pendek). */
function fnv(teks) {
  let h = 2166136261;
  for (const c of teks) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

/** Kode pseudonim tetap untuk satu perangkat, mis. "SK7Q2PXA" (dipakai di CSV, bukan nama). */
export function pseudonim(idPerangkat) {
  const huruf = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let s = 'S';
  for (let i = 0; i < 7; i++) s += huruf[fnv(`${idPerangkat}:${i}`) % huruf.length];
  return s;
}

// ------------------------------------------------------------------ membuat & membaca berkas

export function buatBerkasHasil({ identitas, idPerangkat, progres, percobaan, skala, jurnal, versiAplikasi, sekarang = new Date() }) {
  const kelas = bacaKodeKelas(identitas.kode);
  return {
    format: FORMAT,
    versi: VERSI_FORMAT,
    dibuat: sekarang.toISOString(),
    aplikasi: versiAplikasi,
    siswa: { id: idPerangkat, nama: String(identitas.nama).trim(), kelas: kelas?.kelas ?? identitas.kode, kodeKelas: kelas?.kode ?? identitas.kode },
    progres,
    percobaan: percobaan.map(({ modul, soal, level, fase, benar, kode, pakaiPetunjuk, waktu }) =>
      ({ modul: modul ?? null, soal: soal ?? null, level: level ?? null, fase: fase ?? null, benar: Boolean(benar), kode: kode ?? null, pakaiPetunjuk: Boolean(pakaiPetunjuk), waktu })),
    skala: skala.map(({ aktivitas, jenis, item, skor, waktu }) => ({ aktivitas, jenis, item, skor, waktu })),
    jurnal: jurnal.map(({ modul, pertanyaan, teks, waktu }) => ({ modul, pertanyaan, teks, waktu })),
  };
}

export function namaBerkas(berkas) {
  const aman = (s) => String(s).normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'siswa';
  return `hasil-${aman(berkas.siswa.kelas)}-${aman(berkas.siswa.nama)}-${berkas.dibuat.slice(0, 10)}.json`;
}

/** Membaca teks berkas; melempar Error berbahasa Indonesia bila bukan berkas hasil yang sah. */
export function bacaBerkas(teks) {
  let d;
  try {
    d = JSON.parse(teks);
  } catch {
    throw new Error('bukan berkas hasil PtLSV Space');
  }
  if (d?.format !== FORMAT) throw new Error('bukan berkas hasil PtLSV Space');
  if (d.versi > VERSI_FORMAT) throw new Error('dibuat oleh versi aplikasi yang lebih baru; muat ulang halaman ini');
  if (!d.siswa?.id || !d.siswa?.nama || !Array.isArray(d.percobaan) || !Array.isArray(d.skala)) throw new Error('isi berkas tidak lengkap');
  return { ...d, jurnal: Array.isArray(d.jurnal) ? d.jurnal : [], progres: d.progres ?? {} };
}

/** Satu siswa (perangkat) bisa mengirim beberapa kali: ambil kiriman TERBARU (isi berkas kumulatif). */
export function gabungkan(daftar) {
  const per = new Map();
  for (const b of daftar) {
    const lama = per.get(b.siswa.id);
    if (!lama || b.dibuat > lama.dibuat) per.set(b.siswa.id, b);
  }
  return [...per.values()].sort((a, b) => a.siswa.kelas.localeCompare(b.siswa.kelas) || a.siswa.nama.localeCompare(b.siswa.nama));
}

// ------------------------------------------------------------------ rekap

export function ringkasSiswa(b) {
  const p = b.percobaan;
  const benar = p.filter((x) => x.benar).length;
  const level = p.map((x) => x.level).filter((x) => Number.isInteger(x));
  const hitung = new Map();
  for (const x of p) if (!x.benar && x.kode) hitung.set(x.kode, (hitung.get(x.kode) ?? 0) + 1);
  const utama = [...hitung].sort((a, c) => c[1] - a[1])[0]?.[0] ?? null;
  const modulSelesai = DAFTAR_MODUL.filter((m) => {
    const pr = b.progres?.[m.id];
    return pr && pr.total > 0 && (pr.selesai?.length ?? 0) >= pr.total;
  }).length;
  return {
    id: b.siswa.id,
    nama: b.siswa.nama,
    kelas: b.siswa.kelas,
    kode: pseudonim(b.siswa.id),
    modulSelesai,
    levelTertinggi: level.length ? Math.max(...level) : null,
    jumlah: p.length,
    akurasi: p.length ? benar / p.length : null,
    petunjuk: p.filter((x) => x.pakaiPetunjuk).length,
    kesalahanUtama: utama,
    dikirim: b.dibuat,
  };
}

export function distribusiKesalahan(daftar) {
  const hitung = {};
  for (const b of daftar) for (const x of b.percobaan) if (!x.benar && x.kode) hitung[x.kode] = (hitung[x.kode] ?? 0) + 1;
  return hitung;
}

const rata = (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);

export function ringkasBeban(daftar) {
  const semua = daftar.flatMap((b) => b.skala);
  const paas = semua.filter((s) => s.jenis === 'paas').map((s) => s.skor);
  const lep = semua.filter((s) => s.jenis === 'leppink');
  return {
    jumlahPaas: paas.length,
    paas: rata(paas),
    jumlahLeppink: lep.length,
    leppink: lep.length ? Object.fromEntries(['IL', 'EL', 'GL'].map((j) => [j, rata(lep.filter((s) => s.item.startsWith(j)).map((s) => s.skor))])) : null,
  };
}

// ------------------------------------------------------------------ CSV (format sama dengan server)

function sel(v) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const keCsv = (kolom, baris) => [kolom, ...baris].map((r) => r.map(sel).join(',')).join('\r\n') + '\r\n';

export function csvPercobaan(daftar) {
  const baris = daftar.flatMap((b) => {
    const k = pseudonim(b.siswa.id);
    return b.percobaan.map((x) => [k, x.modul, x.soal, x.level, x.fase, x.benar ? 1 : 0, x.kode, x.pakaiPetunjuk ? 1 : 0, x.waktu]);
  }).sort((a, c) => String(a[8]).localeCompare(String(c[8])));
  return keCsv(KOLOM_PERCOBAAN, baris);
}

export function csvSkala(daftar) {
  const baris = daftar.flatMap((b) => {
    const k = pseudonim(b.siswa.id);
    return b.skala.map((s) => [k, s.aktivitas, s.jenis, s.item, s.skor, s.waktu]);
  }).sort((a, c) => String(a[5]).localeCompare(String(c[5])));
  return keCsv(KOLOM_SKALA, baris);
}
