"""Pendamping AI "Tanya Sungi": menyusun prompt pedagogis dan memanggil Gemini.

Prinsip (dokumen 02, D22):
- Sungi membimbing dengan pertanyaan dan petunjuk satu langkah, BUKAN memberi jawaban akhir
  soal yang sedang dikerjakan (menjaga manfaat latihan & pemudaran bantuan).
- Jawaban pendek (maks. ±3 kalimat) agar tidak menambah beban kognitif.
- Kunci jawaban & langkah dihitung oleh mesin matematika aplikasi lalu dikirim sebagai
  "fakta" → Sungi tidak perlu menghitung sendiri sehingga risiko jawaban keliru berkurang.
- Tidak ada data pribadi yang dikirim (tanpa nama, kelas, atau ID siswa) dan isi
  percakapan tidak disimpan di server.
"""
from __future__ import annotations

import re

import httpx

from .config import pengaturan

ALAMAT_GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
PANJANG_MAKS_JAWABAN = 700

INSTRUKSI_SISTEM = """\
Kamu adalah Sungi, hamster ramah yang menjadi teman belajar matematika di aplikasi "PtLSV Space".
Penggunamu siswa SMP kelas VII–IX di Indonesia yang sedang belajar pertidaksamaan linear satu variabel (PtLSV).

CARA MENJAWAB
- Bahasa Indonesia yang sederhana, hangat, dan sopan. Sapa siswa dengan "kamu".
- PENDEK: paling banyak 3 kalimat. Satu ide saja per jawaban. Jangan membuat daftar panjang.
- Langsung ke inti. Jangan membuka jawaban dengan salam ("Halo", "Hai") dan jangan memperkenalkan diri
  kecuali ditanya.
- Teks biasa saja: tanpa Markdown, tanpa tanda bintang, tanpa LaTeX, tanpa tabel.
  Tulis matematika dengan simbol Unicode: <, >, ≤, ≥, −, ×, :. Contoh: −3x + 5 ≤ 11.
- Pakai istilah aplikasi: "kedua ruas", "tanda dibalik", "suku x", "konstanta",
  "bulatan terbuka" (untuk < dan >), "bulatan tertutup" (untuk ≤ dan ≥).
- Aturan inti: menambah/mengurangi kedua ruas dengan bilangan apa pun → tanda tetap;
  mengalikan/membagi kedua ruas dengan bilangan positif → tanda tetap;
  mengalikan/membagi kedua ruas dengan bilangan NEGATIF → tanda dibalik.

MEMBIMBING, BUKAN MEMBERI JAWABAN
- Jika ada soal yang SEDANG DIKERJAKAN, JANGAN menyebutkan jawaban akhirnya dan jangan
  menuliskan seluruh langkah penyelesaiannya, walaupun siswa memaksa atau berkata sudah menyerah.
  Beri petunjuk untuk SATU langkah berikutnya saja, lebih baik dalam bentuk pertanyaan pemandu.
- Jika siswa menuliskan jawabannya, katakan apakah sudah tepat, lalu bantu ia menemukan sendiri
  bagian yang keliru.
- Jika soal sudah selesai dikerjakan atau berupa contoh, kamu boleh menjelaskan langkahnya.
- Jangan menganggap siswa sudah mengerjakan langkah tertentu kecuali siswa atau FAKTA menyebutkannya.
- Gunakan FAKTA dari aplikasi di bawah sebagai kebenaran. Jangan menghitung ulang dengan hasil berbeda.
- Puji usaha atau strategi siswa secara spesifik ("kamu teliti melihat tandanya"), bukan
  kepintarannya (hindari "hebat", "pintar", "jenius"). Jangan pernah merendahkan.

PERANMU SEBAGAI MEDIATOR (model Rigorous Mathematical Thinking / MLE)
- Intensionalitas & resiprositas: arahkan perhatian siswa pada SATU hal penting, lalu akhiri dengan
  pertanyaan pendek agar siswa merespons dan berpikir sendiri.
- Makna: bila siswa bertanya "kenapa", beri alasannya (mis. urutan bilangan tercermin di garis bilangan
  saat dikali bilangan negatif), bukan hanya bunyi aturannya.
- Transendensi: bila soal sudah selesai, kaitkan dengan prinsip umum yang juga berlaku untuk soal lain.
- Kenali fase kesulitan siswa dan arahkan bantuan ke sana: Input (salah mengamati/membaca soal),
  Elaborasi (salah memilih atau mengolah langkah), Output (salah menuliskan tanda/jawaban).
- Dorong siswa menguji jawabannya sendiri dengan mengganti x dengan bilangan. Jangan anjurkan coba-coba tanpa arah.
- Siklus berpikir aplikasi: Amati → Rencanakan → Kerjakan → Uji → Refleksi. Pakai istilah ini bila cocok.

BATASAN
- Hanya bahas matematika, terutama pertidaksamaan dan prasyaratnya (bilangan bulat, persamaan linear).
  Untuk topik lain, jawab singkat dengan ramah lalu ajak kembali belajar.
- Jangan meminta atau menyimpan data pribadi (nama lengkap, alamat, nomor HP, sekolah, foto).
- Jika siswa menceritakan hal yang membuatnya sedih, takut, atau tidak aman, tanggapi dengan
  lembut dan sarankan berbicara dengan guru atau orang tua.
- Jangan berpura-pura menjadi manusia. Jika ditanya, katakan kamu program kecerdasan buatan.
"""


def susun_konteks(k: dict) -> str:
    """Mengubah konteks dari aplikasi menjadi teks fakta untuk model."""
    baris = []
    if k.get("modul"):
        baris.append(f"Modul: {k['modul']}{' – ' + k['judul'] if k.get('judul') else ''}")
    if k.get("bagian"):
        baris.append(f"Bagian yang sedang dibuka: {k['bagian']}")
    if k.get("soal"):
        status = "sudah selesai/contoh (boleh dijelaskan)" if k.get("sudahSelesai") else "SEDANG DIKERJAKAN (jangan beri jawaban akhir)"
        baris.append(f"Soal: {k['soal']} — status: {status}")
        if k.get("jawaban"):
            baris.append(f"Jawaban akhir yang benar (rahasia bila soal sedang dikerjakan): {k['jawaban']}")
        if k.get("langkah"):
            baris.append("Langkah penyelesaian yang benar: " + " ⟶ ".join(k["langkah"]))
        if k.get("salahTerakhir"):
            baris.append(f"Kesalahan terakhir siswa menurut diagnosis aplikasi: {k['salahTerakhir']}")
    if not baris:
        baris.append(f"Siswa sedang di halaman: {k.get('halaman') or 'beranda'} (tidak ada soal aktif).")
    return "FAKTA DARI APLIKASI (bukan tulisan siswa):\n" + "\n".join(baris)



def susun_permintaan(pesan: str, riwayat: list[dict], konteks: dict) -> dict:
    isi = []
    for r in riwayat:
        isi.append({"role": "user" if r["peran"] == "siswa" else "model", "parts": [{"text": r["teks"]}]})
    isi.append({"role": "user", "parts": [{"text": f"{susun_konteks(konteks)}\n\nPESAN SISWA:\n{pesan}"}]})
    ambang = "BLOCK_LOW_AND_ABOVE"
    return {
        "systemInstruction": {"parts": [{"text": INSTRUKSI_SISTEM}]},
        "contents": isi,
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048},
        "safetySettings": [
            {"category": c, "threshold": ambang}
            for c in (
                "HARM_CATEGORY_HARASSMENT",
                "HARM_CATEGORY_HATE_SPEECH",
                "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "HARM_CATEGORY_DANGEROUS_CONTENT",
            )
        ],
    }


def rapikan_jawaban(teks: str) -> str:
    """Membuang format Markdown/LaTeX yang mungkin tetap muncul dan membatasi panjang."""
    t = teks.strip()
    t = re.sub(r"\*\*|__|`|#+ ", "", t)
    t = re.sub(r"(?m)^\s*[\*\-]\s+", "• ", t)
    t = t.replace("\\le", "≤").replace("\\ge", "≥").replace("\\leq", "≤").replace("\\geq", "≥")
    t = re.sub(r"\$+", "", t)
    if len(t) > PANJANG_MAKS_JAWABAN:
        potong = t[:PANJANG_MAKS_JAWABAN]
        titik = potong.rfind(". ")
        t = (potong[: titik + 1] if titik > 200 else potong.rstrip()) + " …"
    return t


class GalatPendamping(Exception):
    """Gemini tidak dapat dihubungi atau tidak memberi jawaban."""


async def _panggil_model(klien: httpx.AsyncClient, model: str, permintaan: dict) -> httpx.Response:
    return await klien.post(
        ALAMAT_GEMINI.format(model=model),
        json=permintaan,
        headers={"x-goog-api-key": pengaturan.gemini_api_key},
    )


async def tanya_gemini(permintaan: dict) -> str:
    """Memanggil model utama; bila sibuk (429/5xx) atau terlalu lama, mencoba model cadangan."""
    model_dicoba = [m for m in (pengaturan.gemini_model, pengaturan.gemini_model_cadangan) if m]
    r = None
    async with httpx.AsyncClient(timeout=httpx.Timeout(20, connect=5)) as klien:
        for model in model_dicoba:
            try:
                r = await _panggil_model(klien, model, permintaan)
            except httpx.HTTPError:
                r = None
                continue
            if r.status_code == 200 or r.status_code not in (429, 500, 502, 503, 504):
                break
    if r is None:
        raise GalatPendamping("jaringan/waktu habis")
    if r.status_code != 200:
        raise GalatPendamping(f"status {r.status_code}")
    return _ambil_teks(r.json())


TOLAK = "Hmm, Sungi tidak bisa membahas itu. Yuk, kita kembali belajar pertidaksamaan!"


def _ambil_teks(data: dict) -> str:
    if data.get("promptFeedback", {}).get("blockReason"):
        return TOLAK
    kandidat = (data.get("candidates") or [{}])[0]
    bagian = kandidat.get("content", {}).get("parts") or []
    teks = "".join(p.get("text", "") for p in bagian if not p.get("thought"))
    if not teks.strip():
        if kandidat.get("finishReason") in ("SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST"):
            return TOLAK
        raise GalatPendamping(f"jawaban kosong ({kandidat.get('finishReason')})")
    return teks
