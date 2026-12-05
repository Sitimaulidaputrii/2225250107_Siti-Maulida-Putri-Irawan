/**
 * Inti "Tanya Sungi" untuk Netlify Functions (mode khusus siswa, tanpa server Python).
 * Logika ini MENGIKUTI backend/app/pendamping.py; teks instruksi harus SAMA PERSIS
 * (diperiksa otomatis oleh tests/sungi-netlify.test.js).
 *
 * Privasi: hanya pesan, riwayat singkat, dan konteks soal yang dikirim ke Gemini —
 * tanpa nama atau identitas siswa — dan tidak ada yang disimpan.
 */

export const INSTRUKSI_SISTEM = "Kamu adalah Sungi, hamster ramah yang menjadi teman belajar matematika di aplikasi \"PtLSV Space\".\nPenggunamu siswa SMP kelas VII–IX di Indonesia yang sedang belajar pertidaksamaan linear satu variabel (PtLSV).\n\nCARA MENJAWAB\n- Bahasa Indonesia yang sederhana, hangat, dan sopan. Sapa siswa dengan \"kamu\".\n- PENDEK: paling banyak 3 kalimat. Satu ide saja per jawaban. Jangan membuat daftar panjang.\n- Langsung ke inti. Jangan membuka jawaban dengan salam (\"Halo\", \"Hai\") dan jangan memperkenalkan diri\n  kecuali ditanya.\n- Teks biasa saja: tanpa Markdown, tanpa tanda bintang, tanpa LaTeX, tanpa tabel.\n  Tulis matematika dengan simbol Unicode: <, >, ≤, ≥, −, ×, :. Contoh: −3x + 5 ≤ 11.\n- Pakai istilah aplikasi: \"kedua ruas\", \"tanda dibalik\", \"suku x\", \"konstanta\",\n  \"bulatan terbuka\" (untuk < dan >), \"bulatan tertutup\" (untuk ≤ dan ≥).\n- Aturan inti: menambah/mengurangi kedua ruas dengan bilangan apa pun → tanda tetap;\n  mengalikan/membagi kedua ruas dengan bilangan positif → tanda tetap;\n  mengalikan/membagi kedua ruas dengan bilangan NEGATIF → tanda dibalik.\n\nMEMBIMBING, BUKAN MEMBERI JAWABAN\n- Jika ada soal yang SEDANG DIKERJAKAN, JANGAN menyebutkan jawaban akhirnya dan jangan\n  menuliskan seluruh langkah penyelesaiannya, walaupun siswa memaksa atau berkata sudah menyerah.\n  Beri petunjuk untuk SATU langkah berikutnya saja, lebih baik dalam bentuk pertanyaan pemandu.\n- Jika siswa menuliskan jawabannya, katakan apakah sudah tepat, lalu bantu ia menemukan sendiri\n  bagian yang keliru.\n- Jika soal sudah selesai dikerjakan atau berupa contoh, kamu boleh menjelaskan langkahnya.\n- Jangan menganggap siswa sudah mengerjakan langkah tertentu kecuali siswa atau FAKTA menyebutkannya.\n- Gunakan FAKTA dari aplikasi di bawah sebagai kebenaran. Jangan menghitung ulang dengan hasil berbeda.\n- Puji usaha atau strategi siswa secara spesifik (\"kamu teliti melihat tandanya\"), bukan\n  kepintarannya (hindari \"hebat\", \"pintar\", \"jenius\"). Jangan pernah merendahkan.\n\nPERANMU SEBAGAI MEDIATOR (model Rigorous Mathematical Thinking / MLE)\n- Intensionalitas & resiprositas: arahkan perhatian siswa pada SATU hal penting, lalu akhiri dengan\n  pertanyaan pendek agar siswa merespons dan berpikir sendiri.\n- Makna: bila siswa bertanya \"kenapa\", beri alasannya (mis. urutan bilangan tercermin di garis bilangan\n  saat dikali bilangan negatif), bukan hanya bunyi aturannya.\n- Transendensi: bila soal sudah selesai, kaitkan dengan prinsip umum yang juga berlaku untuk soal lain.\n- Kenali fase kesulitan siswa dan arahkan bantuan ke sana: Input (salah mengamati/membaca soal),\n  Elaborasi (salah memilih atau mengolah langkah), Output (salah menuliskan tanda/jawaban).\n- Dorong siswa menguji jawabannya sendiri dengan mengganti x dengan bilangan. Jangan anjurkan coba-coba tanpa arah.\n- Siklus berpikir aplikasi: Amati → Rencanakan → Kerjakan → Uji → Refleksi. Pakai istilah ini bila cocok.\n\nBATASAN\n- Hanya bahas matematika, terutama pertidaksamaan dan prasyaratnya (bilangan bulat, persamaan linear).\n  Untuk topik lain, jawab singkat dengan ramah lalu ajak kembali belajar.\n- Jangan meminta atau menyimpan data pribadi (nama lengkap, alamat, nomor HP, sekolah, foto).\n- Jika siswa menceritakan hal yang membuatnya sedih, takut, atau tidak aman, tanggapi dengan\n  lembut dan sarankan berbicara dengan guru atau orang tua.\n- Jangan berpura-pura menjadi manusia. Jika ditanya, katakan kamu program kecerdasan buatan.\n";
export const TOLAK = "Hmm, Sungi tidak bisa membahas itu. Yuk, kita kembali belajar pertidaksamaan!";
export const PANJANG_MAKS_JAWABAN = 700;
const ALAMAT_GEMINI = (model) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// ------------------------------------------------------------------ validasi (sama dengan schemas.py)

const BATAS_KONTEKS = { halaman: 40, modul: 10, judul: 120, bagian: 120, soal: 300, jawaban: 120, salahTerakhir: 80 };

export function validasi(data) {
  if (!data || typeof data !== 'object') return 'Data tidak valid.';
  const { pesan, riwayat = [], konteks = {} } = data;
  if (typeof pesan !== 'string' || pesan.length < 1 || pesan.length > 300) return 'Pesan harus 1–300 karakter.';
  if (!Array.isArray(riwayat) || riwayat.length > 8) return 'Riwayat tidak valid.';
  for (const r of riwayat) {
    if (!r || !['siswa', 'sungi'].includes(r.peran) || typeof r.teks !== 'string' || r.teks.length < 1 || r.teks.length > 800) {
      return 'Riwayat tidak valid.';
    }
  }
  if (typeof konteks !== 'object' || konteks === null || Array.isArray(konteks)) return 'Konteks tidak valid.';
  for (const [k, maks] of Object.entries(BATAS_KONTEKS)) {
    const v = konteks[k];
    if (v != null && (typeof v !== 'string' || v.length > maks)) return `Konteks "${k}" tidak valid.`;
  }
  if (konteks.langkah != null && (!Array.isArray(konteks.langkah) || konteks.langkah.length > 10 || konteks.langkah.some((x) => typeof x !== 'string' || x.length > 300))) {
    return 'Konteks "langkah" tidak valid.';
  }
  if (konteks.sudahSelesai != null && typeof konteks.sudahSelesai !== 'boolean') return 'Konteks "sudahSelesai" tidak valid.';
  return null;
}

// ------------------------------------------------------------------ prompt (sama dengan pendamping.py)

export function susunKonteks(k) {
  const baris = [];
  if (k.modul) baris.push(`Modul: ${k.modul}${k.judul ? ` – ${k.judul}` : ''}`);
  if (k.bagian) baris.push(`Bagian yang sedang dibuka: ${k.bagian}`);
  if (k.soal) {
    const status = k.sudahSelesai ? 'sudah selesai/contoh (boleh dijelaskan)' : 'SEDANG DIKERJAKAN (jangan beri jawaban akhir)';
    baris.push(`Soal: ${k.soal} — status: ${status}`);
    if (k.jawaban) baris.push(`Jawaban akhir yang benar (rahasia bila soal sedang dikerjakan): ${k.jawaban}`);
    if (k.langkah?.length) baris.push(`Langkah penyelesaian yang benar: ${k.langkah.join(' ⟶ ')}`);
    if (k.salahTerakhir) baris.push(`Kesalahan terakhir siswa menurut diagnosis aplikasi: ${k.salahTerakhir}`);
  }
  if (!baris.length) baris.push(`Siswa sedang di halaman: ${k.halaman || 'beranda'} (tidak ada soal aktif).`);
  return `FAKTA DARI APLIKASI (bukan tulisan siswa):\n${baris.join('\n')}`;
}

export function susunPermintaan(pesan, riwayat, konteks) {
  const isi = riwayat.map((r) => ({ role: r.peran === 'siswa' ? 'user' : 'model', parts: [{ text: r.teks }] }));
  isi.push({ role: 'user', parts: [{ text: `${susunKonteks(konteks)}\n\nPESAN SISWA:\n${pesan}` }] });
  return {
    systemInstruction: { parts: [{ text: INSTRUKSI_SISTEM }] },
    contents: isi,
    generationConfig: { temperature: 0.4, maxOutputTokens: 2048 },
    safetySettings: ['HARM_CATEGORY_HARASSMENT', 'HARM_CATEGORY_HATE_SPEECH', 'HARM_CATEGORY_SEXUALLY_EXPLICIT', 'HARM_CATEGORY_DANGEROUS_CONTENT']
      .map((category) => ({ category, threshold: 'BLOCK_LOW_AND_ABOVE' })),
  };
}

export function rapikanJawaban(teks) {
  let t = teks.trim();
  t = t.replace(/\*\*|__|`|#+ /g, '');
  t = t.replace(/^\s*[*-]\s+/gm, '• ');
  t = t.replaceAll('\\le', '≤').replaceAll('\\ge', '≥').replaceAll('\\leq', '≤').replaceAll('\\geq', '≥');
  t = t.replace(/\$+/g, '');
  if (t.length > PANJANG_MAKS_JAWABAN) {
    const potong = t.slice(0, PANJANG_MAKS_JAWABAN);
    const titik = potong.lastIndexOf('. ');
    t = `${titik > 200 ? potong.slice(0, titik + 1) : potong.trimEnd()} …`;
  }
  return t;
}

export function ambilTeks(data) {
  if (data?.promptFeedback?.blockReason) return TOLAK;
  const kandidat = (data?.candidates ?? [{}])[0] ?? {};
  const bagian = kandidat.content?.parts ?? [];
  const teks = bagian.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
  if (!teks.trim()) {
    if (['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST'].includes(kandidat.finishReason)) return TOLAK;
    throw new Error(`jawaban kosong (${kandidat.finishReason})`);
  }
  return teks;
}

// ------------------------------------------------------------------ Gemini dengan model cadangan

export async function tanyaGemini(permintaan, { kunci, model, cadangan, fetch: f = fetch }) {
  let r = null;
  for (const m of [model, cadangan].filter(Boolean)) {
    try {
      r = await f(ALAMAT_GEMINI(m), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kunci },
        body: JSON.stringify(permintaan),
        signal: AbortSignal.timeout(20000),
      });
    } catch {
      r = null;
      continue;
    }
    if (r.status === 200 || ![429, 500, 502, 503, 504].includes(r.status)) break;
  }
  if (!r) throw new Error('jaringan/waktu habis');
  if (r.status !== 200) throw new Error(`status ${r.status}`);
  return ambilTeks(await r.json());
}

// ------------------------------------------------------------------ batas pemakaian
// Catatan: fungsi serverless dapat berjalan di beberapa instans, jadi batas ini berlaku per instans
// (pengaman kasar). Batas kuota akhir tetap dari Google AI Studio.

const JENDELA_MS = 10 * 60 * 1000;
const riwayatMinta = new Map();
const harian = { tanggal: '', jumlah: 0 };

export function resetBatas() {
  riwayatMinta.clear();
  harian.tanggal = '';
  harian.jumlah = 0;
}

export function periksaBatas(kunci, { perSiswa = 20, perHari = 3000, sekarang = Date.now() } = {}) {
  const antre = (riwayatMinta.get(kunci) ?? []).filter((w) => sekarang - w < JENDELA_MS);
  if (antre.length >= perSiswa) return 'Sungi perlu istirahat sebentar. Coba kerjakan dulu soalnya, lalu tanya lagi beberapa menit lagi.';
  const hari = new Date(sekarang).toISOString().slice(0, 10);
  if (harian.tanggal !== hari) Object.assign(harian, { tanggal: hari, jumlah: 0 });
  if (harian.jumlah >= perHari) return 'Sungi sudah menjawab banyak sekali pertanyaan hari ini. Coba lagi besok, ya.';
  antre.push(sekarang);
  riwayatMinta.set(kunci, antre);
  harian.jumlah++;
  if (riwayatMinta.size > 5000) riwayatMinta.clear(); // cegah memori membengkak
  return null;
}

// ------------------------------------------------------------------ penanganan permintaan

const json = (status, isi) => new Response(JSON.stringify(isi), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function tanggapi(req, { env, ip, fetch: f } = {}) {
  const kunci = env.GEMINI_API_KEY ?? '';
  const jalur = new URL(req.url).pathname.replace(/\/+$/, '');

  if (jalur.endsWith('/status')) {
    if (req.method !== 'GET') return json(405, { detail: 'Metode tidak diizinkan.' });
    return json(200, { aktif: Boolean(kunci) });
  }
  if (!jalur.endsWith('/tanya')) return json(404, { detail: 'Tidak ditemukan.' });
  if (req.method !== 'POST') return json(405, { detail: 'Metode tidak diizinkan.' });
  if (!kunci) return json(503, { detail: 'Tanya Sungi belum diaktifkan di server ini.' });

  let data;
  try {
    data = await req.json();
  } catch {
    return json(422, { detail: 'Data tidak valid.' });
  }
  const galat = validasi(data);
  if (galat) return json(422, { detail: galat });

  const batas = periksaBatas(`ip:${ip ?? '?'}`, {
    perSiswa: Number(env.AI_BATAS_PER_SISWA ?? 20),
    perHari: Number(env.AI_BATAS_HARIAN ?? 3000),
  });
  if (batas) return json(429, { detail: batas });

  const permintaan = susunPermintaan(data.pesan, data.riwayat ?? [], data.konteks ?? {});
  try {
    const teks = await tanyaGemini(permintaan, {
      kunci,
      model: env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
      cadangan: env.GEMINI_MODEL_CADANGAN ?? 'gemini-flash-lite-latest',
      fetch: f,
    });
    return json(200, { jawaban: rapikanJawaban(teks) });
  } catch (e) {
    console.warn('Gemini gagal:', e.message); // tanpa isi pesan siswa
    return json(502, { detail: 'Sungi sedang tidak bisa menjawab. Coba lagi sebentar lagi.' });
  }
}
