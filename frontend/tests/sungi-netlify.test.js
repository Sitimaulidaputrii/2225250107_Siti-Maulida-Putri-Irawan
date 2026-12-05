import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { INSTRUKSI_SISTEM, TOLAK, rapikanJawaban, resetBatas, susunKonteks, tanggapi } from '../netlify/sungi-inti.mjs';

const ASAL = 'https://ptlsv-space.netlify.app';
const env = { GEMINI_API_KEY: 'kunci-uji', AI_BATAS_PER_SISWA: '3' };
const KONTEKS = { modul: 'M4', soal: '−3x + 5 ≤ 11', jawaban: 'x ≥ −2', langkah: ['−3x + 5 ≤ 11', '−3x ≤ 6', 'x ≥ −2'] };

const tanya = (isi, opsi = {}) => tanggapi(
  new Request(`${ASAL}/api/pendamping/tanya`, { method: 'POST', body: JSON.stringify(isi), headers: { 'Content-Type': 'application/json' } }),
  { env, ip: '1.2.3.4', ...opsi },
);
const jawabanGemini = (teks, status = 200) => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: teks }] } }] }), { status });

beforeEach(() => resetBatas());

describe('Tanya Sungi di Netlify', () => {
  it('instruksi Sungi SAMA PERSIS dengan versi server Python', () => {
    const py = readFileSync(new URL('../../backend/app/pendamping.py', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    const m = py.match(/INSTRUKSI_SISTEM = """\\\n([\s\S]*?)"""/);
    expect(m, 'INSTRUKSI_SISTEM ditemukan di pendamping.py').toBeTruthy();
    expect(INSTRUKSI_SISTEM).toBe(m[1]);
  });

  it('status: aktif bila ada kunci', async () => {
    const r = await tanggapi(new Request(`${ASAL}/api/pendamping/status`), { env });
    expect(await r.json()).toEqual({ aktif: true });
    const r2 = await tanggapi(new Request(`${ASAL}/api/pendamping/status`), { env: {} });
    expect(await r2.json()).toEqual({ aktif: false });
  });

  it('tanpa kunci → 503', async () => {
    expect((await tanya({ pesan: 'halo' }, { env: {} })).status).toBe(503);
  });

  it('validasi pesan seperti server Python', async () => {
    expect((await tanya({ pesan: '' })).status).toBe(422);
    expect((await tanya({ pesan: 'a'.repeat(301) })).status).toBe(422);
    expect((await tanya({ pesan: 'x', riwayat: [{ peran: 'guru', teks: 'x' }] })).status).toBe(422);
    expect((await tanya({ pesan: 'x', konteks: { soal: 'y'.repeat(301) } })).status).toBe(422);
  });

  it('mengirim konteks soal dan merapikan jawaban', async () => {
    const f = vi.fn(async () => jawabanGemini('**Coba** bagi kedua ruas dengan $-3$.'));
    const r = await tanya({ pesan: 'mulai dari mana?', riwayat: [{ peran: 'sungi', teks: 'Hai!' }], konteks: KONTEKS }, { fetch: f });
    expect(await r.json()).toEqual({ jawaban: 'Coba bagi kedua ruas dengan -3.' });
    const kirim = JSON.parse(f.mock.calls[0][1].body);
    expect(f.mock.calls[0][1].headers['x-goog-api-key']).toBe('kunci-uji');
    expect(kirim.systemInstruction.parts[0].text).toBe(INSTRUKSI_SISTEM);
    expect(kirim.contents.map((c) => c.role)).toEqual(['model', 'user']);
    expect(kirim.contents[1].parts[0].text).toContain('SEDANG DIKERJAKAN');
  });

  it('model utama sibuk → mencoba model cadangan', async () => {
    const f = vi.fn()
      .mockResolvedValueOnce(new Response('{}', { status: 503 }))
      .mockResolvedValueOnce(jawabanGemini('Coba lagi langkah pertama.'));
    const r = await tanya({ pesan: 'halo' }, { fetch: f });
    expect(r.status).toBe(200);
    expect(f.mock.calls[1][0]).toContain('gemini-flash-lite-latest');
  });

  it('Gemini gagal → 502; konten diblokir → pesan penolakan ramah', async () => {
    expect((await tanya({ pesan: 'halo' }, { fetch: async () => new Response('{}', { status: 400 }) })).status).toBe(502);
    const r = await tanya({ pesan: 'halo' }, { fetch: async () => new Response(JSON.stringify({ promptFeedback: { blockReason: 'SAFETY' } })) });
    expect((await r.json()).jawaban).toBe(TOLAK);
  });

  it('batas pemakaian per perangkat', async () => {
    const f = async () => jawabanGemini('ok');
    for (let i = 0; i < 3; i++) expect((await tanya({ pesan: 'halo' }, { fetch: f })).status).toBe(200);
    expect((await tanya({ pesan: 'halo' }, { fetch: f })).status).toBe(429);
  });

  it('susunKonteks & rapikanJawaban sama perilakunya dengan Python', () => {
    expect(susunKonteks({ ...KONTEKS, sudahSelesai: true })).toContain('boleh dijelaskan');
    expect(susunKonteks({ halaman: 'lab' })).toContain('halaman: lab');
    const panjang = rapikanJawaban('Kalimat pendek. '.repeat(80));
    expect(panjang.length).toBeLessThanOrEqual(702);
    expect(panjang.endsWith('…')).toBe(true);
  });
});
