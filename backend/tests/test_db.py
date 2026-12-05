"""Alamat basis data dari layanan hosting dikenali dengan benar."""
from app.db import normalkan_url


def test_alamat_postgres_dari_hosting():
    assert normalkan_url("postgres://u:p@host/db") == "postgresql+psycopg://u:p@host/db"
    neon = "postgresql://u:p@ep-x.neon.tech/neondb?sslmode=require"
    assert normalkan_url(neon) == "postgresql+psycopg://u:p@ep-x.neon.tech/neondb?sslmode=require"


def test_alamat_lain_tidak_diubah():
    assert normalkan_url("sqlite:///./tandatepat.db") == "sqlite:///./tandatepat.db"
    assert normalkan_url("postgresql+psycopg://u@h/d") == "postgresql+psycopg://u@h/d"
