"""Pendamping AI "Tanya Sungi": Gemini diganti tiruan, jadi tes tidak memakai internet/kuota."""
from dataclasses import replace

import pytest

from app import pendamping as inti
from app.config import pengaturan
from app.routers import pendamping as rute
from conftest import auth

KONTEKS = {"modul": "M4", "soal": "−3x + 5 ≤ 11", "jawaban": "x ≥ −2", "langkah": ["−3x + 5 ≤ 11", "−3x ≤ 6", "x ≥ −2"]}


@pytest.fixture
def ai(monkeypatch):
    """Mengaktifkan fitur dengan kunci palsu dan menangkap permintaan ke Gemini."""
    monkeypatch.setattr(rute, "pengaturan", replace(pengaturan, gemini_api_key="kunci-uji", ai_batas_per_siswa=3))
    rute.reset_batas_pendamping()
    tertangkap = []

    async def tiruan(permintaan):
        tertangkap.append(permintaan)
        return "**Coba** bagi kedua ruas dengan $-3$. Apa yang terjadi pada tandanya?"

    monkeypatch.setattr(rute, "tanya_gemini", tiruan)
    return tertangkap


def test_nonaktif_tanpa_kunci(klien, monkeypatch):
    monkeypatch.setattr(rute, "pengaturan", replace(pengaturan, gemini_api_key=""))
    assert klien.get("/api/pendamping/status").json() == {"aktif": False}
    assert klien.post("/api/pendamping/tanya", json={"pesan": "halo"}).status_code == 503


def test_tanya_mengirim_konteks_dan_merapikan_jawaban(klien, ai):
    assert klien.get("/api/pendamping/status").json() == {"aktif": True}
    r = klien.post("/api/pendamping/tanya", json={
        "pesan": "aku harus mulai dari mana?",
        "riwayat": [{"peran": "siswa", "teks": "hai"}, {"peran": "sungi", "teks": "Hai juga!"}],
        "konteks": KONTEKS,
    })
    assert r.status_code == 200
    assert r.json()["jawaban"] == "Coba bagi kedua ruas dengan -3. Apa yang terjadi pada tandanya?"
    p = ai[0]
    assert "JANGAN menyebutkan jawaban akhirnya" in p["systemInstruction"]["parts"][0]["text"]
    assert [c["role"] for c in p["contents"]] == ["user", "model", "user"]
    terakhir = p["contents"][-1]["parts"][0]["text"]
    assert "SEDANG DIKERJAKAN" in terakhir and "x ≥ −2" in terakhir and "aku harus mulai dari mana?" in terakhir


def test_soal_selesai_boleh_dijelaskan():
    teks = inti.susun_konteks({**KONTEKS, "sudahSelesai": True})
    assert "boleh dijelaskan" in teks and "SEDANG DIKERJAKAN" not in teks


def test_validasi_pesan(klien, ai):
    assert klien.post("/api/pendamping/tanya", json={"pesan": ""}).status_code == 422
    assert klien.post("/api/pendamping/tanya", json={"pesan": "a" * 301}).status_code == 422
    assert klien.post("/api/pendamping/tanya", json={"pesan": "x", "riwayat": [{"peran": "guru", "teks": "x"}]}).status_code == 422


def test_batas_pesan_per_siswa(klien, ai):
    for _ in range(3):
        assert klien.post("/api/pendamping/tanya", json={"pesan": "halo"}).status_code == 200
    r = klien.post("/api/pendamping/tanya", json={"pesan": "halo"})
    assert r.status_code == 429 and "istirahat" in r.json()["detail"]


def test_guru_dapat_mematikan(klien, ai, guru, kelas, siswa):
    assert klien.post("/api/pendamping/tanya", json={"pesan": "halo"}, headers=auth(siswa["token"])).status_code == 200
    klien.patch(f"/api/kelas/{kelas['id']}/pengaturan", json={"pendampingAI": False}, headers=auth(guru["token"]))
    r = klien.post("/api/pendamping/tanya", json={"pesan": "halo"}, headers=auth(siswa["token"]))
    assert r.status_code == 403 and "guru" in r.json()["detail"]


def test_gemini_gagal_jadi_502(klien, ai, monkeypatch):
    async def gagal(_):
        raise inti.GalatPendamping("uji")

    monkeypatch.setattr(rute, "tanya_gemini", gagal)
    assert klien.post("/api/pendamping/tanya", json={"pesan": "halo"}).status_code == 502


def test_rapikan_jawaban_memotong_yang_terlalu_panjang():
    hasil = inti.rapikan_jawaban("Kalimat pendek. " * 80)
    assert len(hasil) <= inti.PANJANG_MAKS_JAWABAN + 2 and hasil.endswith("…")


def test_ambil_teks_menolak_konten_terblokir():
    assert inti._ambil_teks({"promptFeedback": {"blockReason": "SAFETY"}}) == inti.TOLAK
    assert inti._ambil_teks({"candidates": [{"finishReason": "SAFETY"}]}) == inti.TOLAK
    assert inti._ambil_teks({"candidates": [{"content": {"parts": [{"text": "pikir", "thought": True}, {"text": "Jawab"}]}}]}) == "Jawab"
