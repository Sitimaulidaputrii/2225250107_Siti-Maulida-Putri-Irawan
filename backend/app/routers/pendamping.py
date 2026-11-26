"""Endpoint pendamping AI "Tanya Sungi" (dokumen 07 §7.6).

Isi percakapan TIDAK disimpan dan tidak dicatat di log. Yang dikirim ke Gemini hanya
pesan siswa, riwayat singkat, dan konteks soal — tanpa nama, kelas, atau ID siswa.
"""
import logging
import time
from collections import defaultdict, deque
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlmodel import Session

from ..config import pengaturan
from ..db import get_session
from ..models import Kelas, Siswa
from ..pendamping import GalatPendamping, rapikan_jawaban, susun_permintaan, tanya_gemini
from ..schemas import PertanyaanPendamping
from ..security import _bearer, baca_token

router = APIRouter(prefix="/api/pendamping", tags=["pendamping"])
log = logging.getLogger("ptlsv-space.pendamping")

JENDELA_DETIK = 600
_riwayat_minta: dict[str, deque] = defaultdict(deque)
_harian = {"tanggal": date.today(), "jumlah": 0}


def reset_batas_pendamping() -> None:
    """Untuk pengujian."""
    _riwayat_minta.clear()
    _harian.update(tanggal=date.today(), jumlah=0)


def aktif() -> bool:
    return bool(pengaturan.gemini_api_key)


def _siswa_opsional(kred: HTTPAuthorizationCredentials | None, sesi: Session) -> Siswa | None:
    """Siswa yang tergabung kelas dikenali dari tokennya; siswa mandiri tetap boleh bertanya."""
    if kred is None:
        return None
    try:
        peran, id_ = baca_token(kred.credentials)
    except HTTPException:
        return None
    return sesi.get(Siswa, id_) if peran == "siswa" else None


def _periksa_batas(kunci: str) -> None:
    sekarang = time.monotonic()
    antrean = _riwayat_minta[kunci]
    while antrean and sekarang - antrean[0] > JENDELA_DETIK:
        antrean.popleft()
    if len(antrean) >= pengaturan.ai_batas_per_siswa:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            "Sungi perlu istirahat sebentar. Coba kerjakan dulu soalnya, lalu tanya lagi beberapa menit lagi.",
        )
    if _harian["tanggal"] != date.today():
        _harian.update(tanggal=date.today(), jumlah=0)
    if _harian["jumlah"] >= pengaturan.ai_batas_harian:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS, "Sungi sudah menjawab banyak sekali pertanyaan hari ini. Coba lagi besok, ya.")
    antrean.append(sekarang)
    _harian["jumlah"] += 1


@router.get("/status")
def status_pendamping() -> dict:
    return {"aktif": aktif()}


@router.post("/tanya")
async def tanya(
    data: PertanyaanPendamping,
    request: Request,
    kred: HTTPAuthorizationCredentials | None = Depends(_bearer),
    sesi: Session = Depends(get_session),
) -> dict:
    if not aktif():
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Tanya Sungi belum diaktifkan di server ini.")
    siswa = _siswa_opsional(kred, sesi)
    if siswa is not None:
        kelas = sesi.get(Kelas, siswa.kelas_id)
        if kelas is not None and not kelas.pengaturan.get("pendampingAI", True):
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Tanya Sungi sedang dimatikan oleh gurumu.")
    kunci = f"siswa:{siswa.id}" if siswa else f"ip:{request.client.host if request.client else '?'}"
    _periksa_batas(kunci)

    permintaan = susun_permintaan(
        data.pesan,
        [r.model_dump() for r in data.riwayat],
        data.konteks.model_dump(exclude_none=True),
    )
    try:
        teks = await tanya_gemini(permintaan)
    except GalatPendamping as e:
        log.warning("Gemini gagal: %s", e)  # tanpa isi pesan siswa
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Sungi sedang tidak bisa menjawab. Coba lagi sebentar lagi.") from None
    return {"jawaban": rapikan_jawaban(teks)}
