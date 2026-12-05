import { describe, expect, it } from 'vitest';
import {
  KOLOM_PERCOBAAN, KOLOM_SKALA, bacaBerkas, bacaKodeKelas, buatBerkasHasil, csvPercobaan, csvSkala,
  distribusiKesalahan, gabungkan, namaBerkas, pseudonim, ringkasBeban, ringkasSiswa, validasiIdentitas,
} from '../src/rekap/berkas.js';

const percobaan = [
  { id: 'a', modul: 'M4', soal: '-3x + 5 <= 11', level: 3, fase: 'lengkapi1', benar: false, kode: 'E1', pakaiPetunjuk: true, waktu: '2026-12-05T01:00:00Z', tersinkron: false },
  { id: 'b', modul: 'M4', soal: '-2x > 8', level: 3, fase: 'lengkapi1', benar: true, kode: null, pakaiPetunjuk: false, waktu: '2026-12-05T01:02:00Z' },
  { id: 'c', modul: 'M4', soal: 'soal, "berkoma"', level: 4, fase: 'mandiri', benar: false, kode: 'E1', pakaiPetunjuk: false, waktu: '2026-12-05T01:05:00Z' },
];
const skala = [
  { id: 's1', aktivitas: 'M4/5', jenis: 'paas', item: 'usaha', skor: 6, waktu: '2026-12-05T01:06:00Z' },
  { id: 's2', aktivitas: 'M4', jenis: 'leppink', item: 'IL1', skor: 7, waktu: '2026-12-05T01:07:00Z' },
  { id: 's3', aktivitas: 'M4', jenis: 'leppink', item: 'GL2', skor: 9, waktu: '2026-12-05T01:07:00Z' },
];
const progres = { M0: { selesai: [0], total: 1 }, M1: { selesai: [0, 1, 2], total: 3 }, M4: { selesai: [0, 1], total: 8 } };

const buat = (o = {}) => buatBerkasHasil({
  identitas: { nama: 'Nadia', kode: 'IXA-P' }, idPerangkat: 'perangkat-1', progres, percobaan, skala,
  jurnal: [{ id: 'j', modul: 'M4', pertanyaan: 'Mengapa?', teks: 'Karena dibagi negatif.', waktu: '2026-12-05T01:08:00Z' }],
  versiAplikasi: '0.1.0', sekarang: new Date('2026-12-05T02:00:00Z'), ...o,
});

describe('kode kelas & identitas', () => {
  it('membaca akhiran P (skala beban) dan T (tanpa Tanya Sungi)', () => {
    expect(bacaKodeKelas('ixa')).toEqual({ kode: 'IXA', kelas: 'IXA', skalaBeban: false, tanpaSungi: false });
    expect(bacaKodeKelas('IXB-PT')).toMatchObject({ kelas: 'IXB', skalaBeban: true, tanpaSungi: true });
    expect(bacaKodeKelas('IX A')).toMatchObject({ kelas: 'IXA' });
    expect(bacaKodeKelas('A')).toBeNull();
    expect(bacaKodeKelas('IXA-X')).toBeNull();
  });

  it('validasi identitas', () => {
    expect(validasiIdentitas({ nama: 'Nadia', kode: 'IXA' })).toBeNull();
    expect(validasiIdentitas({ nama: 'N', kode: 'IXA' })).toMatch(/Nama/);
    expect(validasiIdentitas({ nama: 'Nadia', kode: '' })).toMatch(/Kode kelas/);
  });

  it('pseudonim tetap untuk perangkat yang sama dan berbeda antarperangkat', () => {
    expect(pseudonim('perangkat-1')).toBe(pseudonim('perangkat-1'));
    expect(pseudonim('perangkat-1')).not.toBe(pseudonim('perangkat-2'));
    expect(pseudonim('perangkat-1')).toMatch(/^S[A-Z2-9]{7}$/);
  });
});

describe('berkas hasil', () => {
  it('dibuat tanpa data internal, lalu terbaca kembali utuh', () => {
    const b = buat();
    expect(b.siswa).toEqual({ id: 'perangkat-1', nama: 'Nadia', kelas: 'IXA', kodeKelas: 'IXA-P' });
    expect(b.percobaan[0]).not.toHaveProperty('tersinkron');
    expect(b.percobaan[0]).not.toHaveProperty('id');
    expect(bacaBerkas(JSON.stringify(b))).toEqual(b);
    expect(namaBerkas(b)).toBe('hasil-IXA-Nadia-2026-12-05.json');
  });

  it('menolak berkas yang bukan hasil PtLSV Space', () => {
    expect(() => bacaBerkas('bukan json')).toThrow(/bukan berkas hasil/);
    expect(() => bacaBerkas('{"format":"lain"}')).toThrow(/bukan berkas hasil/);
    expect(() => bacaBerkas(JSON.stringify({ ...buat(), versi: 99 }))).toThrow(/versi aplikasi yang lebih baru/);
    expect(() => bacaBerkas(JSON.stringify({ ...buat(), percobaan: null }))).toThrow(/tidak lengkap/);
  });

  it('kiriman ganda dari siswa yang sama: yang terbaru dipakai', () => {
    const lama = buat({ sekarang: new Date('2026-12-01T00:00:00Z'), percobaan: percobaan.slice(0, 1) });
    const baru = buat();
    const lain = buat({ idPerangkat: 'perangkat-2', identitas: { nama: 'Raka', kode: 'IXA' } });
    const hasil = gabungkan([baru, lain, lama]);
    expect(hasil.map((b) => b.siswa.nama)).toEqual(['Nadia', 'Raka']);
    expect(hasil[0].percobaan).toHaveLength(3);
  });
});

describe('rekap', () => {
  it('ringkasan per siswa', () => {
    const r = ringkasSiswa(buat());
    expect(r).toMatchObject({ nama: 'Nadia', kelas: 'IXA', modulSelesai: 2, levelTertinggi: 4, jumlah: 3, petunjuk: 1, kesalahanUtama: 'E1' });
    expect(r.akurasi).toBeCloseTo(1 / 3);
  });

  it('distribusi kesalahan & beban kognitif', () => {
    const d = [buat(), buat({ idPerangkat: 'p2' })];
    expect(distribusiKesalahan(d)).toEqual({ E1: 4 });
    const beban = ringkasBeban(d);
    expect(beban).toMatchObject({ jumlahPaas: 2, paas: 6, jumlahLeppink: 4 });
    expect(beban.leppink).toEqual({ IL: 7, EL: null, GL: 9 });
  });

  it('CSV: kolom sama dengan ekspor server, anonim, dan aman untuk koma/kutip', () => {
    const d = [buat()];
    const baris = csvPercobaan(d).trim().split('\r\n');
    expect(baris[0]).toBe(KOLOM_PERCOBAAN.join(','));
    expect(baris).toHaveLength(4);
    expect(csvPercobaan(d)).not.toContain('Nadia');
    expect(baris[1].startsWith(pseudonim('perangkat-1'))).toBe(true);
    expect(baris[3]).toContain('"soal, ""berkoma"""');
    expect(baris[1].split(',').slice(5, 8)).toEqual(['0', 'E1', '1']);
    expect(csvSkala(d).split('\r\n')[0]).toBe(KOLOM_SKALA.join(','));
  });
});
