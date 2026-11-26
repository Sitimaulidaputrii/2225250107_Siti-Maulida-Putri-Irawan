"""Pengaturan aplikasi, dibaca dari variabel lingkungan (atau file .env)."""
import os
from dataclasses import dataclass, field
from pathlib import Path

from dotenv import load_dotenv

AKAR_BACKEND = Path(__file__).resolve().parent.parent
load_dotenv(AKAR_BACKEND / ".env")


KUNCI_BAWAAN = "kunci-pengembangan-saja-ganti-SECRET_KEY-di-produksi"


def _daftar(nilai: str) -> list[str]:
    return [s.strip() for s in nilai.split(",") if s.strip()]


@dataclass(frozen=True)
class Pengaturan:
    secret_key: str = os.getenv("SECRET_KEY", KUNCI_BAWAAN)
    database_url: str = os.getenv("DATABASE_URL", f"sqlite:///{AKAR_BACKEND / 'tandatepat.db'}")
    cors_origins: list[str] = field(
        default_factory=lambda: _daftar(os.getenv("CORS_ORIGINS", "http://localhost:5173"))
    )
    # Pendamping AI "Tanya Sungi" (opsional). Tanpa kunci, fitur otomatis disembunyikan.
    gemini_api_key: str = os.getenv("GEMINI_API_KEY", "")
    gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3.1-flash-lite")
    # Dipakai bila model utama sibuk/gagal (kosongkan untuk mematikan)
    gemini_model_cadangan: str = os.getenv("GEMINI_MODEL_CADANGAN", "gemini-flash-lite-latest")
    ai_batas_per_siswa: int = int(os.getenv("AI_BATAS_PER_SISWA", "20"))  # pesan per 10 menit
    ai_batas_harian: int = int(os.getenv("AI_BATAS_HARIAN", "3000"))  # total pesan per hari (semua siswa)
    frontend_dist: Path = Path(
        os.getenv("FRONTEND_DIST", str(AKAR_BACKEND.parent / "frontend" / "dist"))
    )


pengaturan = Pengaturan()
