import { describe, expect, it } from 'vitest';
import { bilanganUji, butirAmati, operasiKunci } from '../src/components/siklusRmt.js';
import { langkahPenyelesaian, memenuhi } from '../src/engine/penyelesai.js';

describe('siklus RMT — Amati', () => {
  it('soal dengan pembagi negatif: jawaban benar "Ya, dibalik"', () => {
    const langkah = langkahPenyelesaian('-3x + 5 <= 11');
    expect(operasiKunci(langkah)).toEqual({ jenis: 'bagi', nilai: '-3' });
    const b = butirAmati(langkah);
    expect(b.benar).toBe(0);
    expect(b.umpan[1]).toMatch(/dibagi −3, bilangan negatif/);
  });

  it('soal dengan pembagi positif: jawaban benar "Tidak, tetap"', () => {
    const b = butirAmati(langkahPenyelesaian('2x - 1 > 7'));
    expect(b.benar).toBe(1);
    expect(b.umpan[0]).toMatch(/positif/);
  });

  it('bentuk 7 − x: dikali −1 juga dikenali', () => {
    const langkah = langkahPenyelesaian('7 - x < 10');
    expect(operasiKunci(langkah)?.jenis).toBe('kali');
    expect(butirAmati(langkah).benar).toBe(0);
  });

  it('koefisien 1: tidak perlu dibagi', () => {
    const b = butirAmati(langkahPenyelesaian('x + 4 < 9'));
    expect(b.benar).toBe(1);
    expect(b.umpan[0]).toMatch(/koefisiennya sudah 1/);
  });
});

describe('siklus RMT — Uji (validasi substitusi)', () => {
  for (const soal of ['-3x + 5 <= 11', '2x - 1 > 7', '7 - x < 10', '4x > 6', '-2x >= 5']) {
    it(soal, () => {
      const daftar = bilanganUji(soal);
      const benar = daftar.filter((t) => memenuhi(soal, t));
      const salah = daftar.filter((t) => !memenuhi(soal, t));
      expect(benar.length, 'ada bilangan di dalam himpunan').toBeGreaterThan(0);
      expect(salah.length, 'ada bilangan di luar himpunan').toBeGreaterThan(0);
      daftar.forEach((t) => expect(Number.isInteger(t)).toBe(true));
    });
  }
});
