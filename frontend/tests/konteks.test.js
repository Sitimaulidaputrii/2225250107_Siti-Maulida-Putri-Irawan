import { describe, expect, it, vi } from 'vitest';
import { ambilKonteks, aturKonteks, aturSoalAktif, dengarKonteks, kosongkanKonteks } from '../src/pendamping/konteks.js';
import { buatSoal } from '../src/engine/generator.js';

describe('konteks Tanya Sungi', () => {
  it('pindah halaman mengosongkan konteks lama', () => {
    aturKonteks({ modul: 'M4', soal: '−2x > 8' });
    kosongkanKonteks('lab');
    expect(ambilKonteks()).toEqual({ halaman: 'lab' });
  });

  it('soal aktif membawa kunci & langkah dari mesin (Unicode), status belum selesai', () => {
    kosongkanKonteks('modul');
    const soal = buatSoal(3, () => 0.42);
    aturSoalAktif(soal);
    const k = ambilKonteks();
    expect(k.soal).not.toMatch(/<=|>=/);
    expect(k.jawaban).toMatch(/^x [<>≤≥] /);
    expect(k.langkah.length).toBe(Math.min(10, soal.langkah.length));
    expect(k.sudahSelesai).toBe(false);
  });

  it('soal baru menghapus catatan kesalahan soal sebelumnya', () => {
    aturKonteks({ salahTerakhir: 'E1 – Lupa membalik tanda' });
    aturSoalAktif(buatSoal(2, () => 0.1));
    expect(ambilKonteks().salahTerakhir).toBeNull();
  });

  it('memberi tahu pendengar setiap perubahan', () => {
    const f = vi.fn();
    const berhenti = dengarKonteks(f);
    aturKonteks({ sudahSelesai: true });
    berhenti();
    aturKonteks({ sudahSelesai: false });
    expect(f).toHaveBeenCalledTimes(1);
  });
});
