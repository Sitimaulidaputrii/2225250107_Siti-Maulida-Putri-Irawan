"""Koneksi basis data (SQLite untuk uji coba kecil, PostgreSQL untuk produksi)."""
from collections.abc import Iterator

from sqlmodel import Session, SQLModel, create_engine

from .config import pengaturan


def normalkan_url(url: str) -> str:
    """Alamat dari Neon/Supabase/Render ("postgres://…" atau "postgresql://…") → driver psycopg 3."""
    for awalan in ("postgres://", "postgresql://"):
        if url.startswith(awalan):
            return "postgresql+psycopg://" + url[len(awalan):]
    return url


def buat_engine(url: str):
    url = normalkan_url(url)
    if url.startswith("sqlite"):
        return create_engine(url, connect_args={"check_same_thread": False})
    # pool_pre_ping: basis data serverless (Neon/Supabase) dapat menutup koneksi yang lama menganggur
    return create_engine(url, pool_pre_ping=True, pool_recycle=300)


engine = buat_engine(pengaturan.database_url)


def siapkan_db(e=None) -> None:
    from . import models  # noqa: F401 — mendaftarkan tabel

    SQLModel.metadata.create_all(e or engine)


def get_session() -> Iterator[Session]:
    with Session(engine) as sesi:
        yield sesi
