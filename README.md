# PtLSV Space — Aplikasi Belajar PtLSV

Aplikasi web progresif (PWA) untuk siswa SMP mempelajari **Pertidaksamaan Linear Satu Variabel** dengan model pembelajaran ***Rigorous Mathematical Thinking*** (RMT), dirancang dengan prinsip Teori Beban Kognitif dan hasil wawancara siswa. Aplikasi dapat dibuka di browser dan **diinstal langsung dari browser** (Android, iOS, desktop) tanpa Play Store atau App Store, serta berjalan *offline*.

- Dokumen perencanaan: [docs/perencanaan/](docs/perencanaan/README.md) (status pengerjaan ada di §8.6 dokumen 08)
- Instrumen penelitian & uji coba: [docs/instrumen/](docs/instrumen/README.md)

## Fitur

**Untuk siswa**
- Beranda berupa **Galaxy Map** minimalis: satu planet utama (modul berikutnya) dan empat planet menu (Materi, Contoh, Latihan, Progres) di satu orbit. Tema bawaan **biru malam** (tema terang tetap tersedia), huruf Nunito, dan maskot **Sungi si hamster matematika**. Sungi menyapa, memberi petunjuk, dan menyemangati, tetapi sengaja tidak muncul di layar materi agar siswa tetap fokus.
- **Model RMT**: setiap modul dibuka dengan kartu **Tujuan · Makna · Alat berpikir** dan ditutup dengan **Bawa pulang** (prinsip umum) serta **jurnal refleksi**. Setiap soal latihan mengikuti siklus **Amati → Kerjakan → Uji → Refleksi** (lihat [dokumen 11](docs/perencanaan/11-model-rmt.md)).
- **7 modul** (M0 Siap-Siap → M6 Soal Cerita). Konten modul ditulis dalam JSON di `frontend/public/konten/`.
- **Contoh langkah demi langkah** yang dibuka satu per ketukan, **contoh berpasangan**, serta garis bilangan dan cek substitusi.
- **Latihan adaptif**: bantuan berkurang bertahap (contoh → lengkapi → mandiri), dengan petunjuk 3 tingkat dan **umpan balik diagnostik E1–E8**.
- **Lab Garis Bilangan**: titik dicerminkan saat dikali bilangan negatif, sehingga siswa *melihat* mengapa tanda dibalik.
- **Soal cerita 5 tahap**: Tandai (stabilo) → Misalkan → Model → Selesaikan → Tafsirkan.
- **Tanya Sungi**, pendamping AI (Gemini): siswa bisa bertanya kapan saja. Sungi membimbing satu langkah tanpa membocorkan jawaban, tahu soal yang sedang dikerjakan, dan istirahat saat Cek Cepat. Aktif bila server diberi `GEMINI_API_KEY`.
- **Latihan Bebas** (soal acak tanpa batas), **Progresku**, **Kartu Aturan** (tombol ?), dan **Pengaturan** (ukuran huruf, tema gelap, kurangi animasi).
- **Kirim hasilku ke guru** (mode khusus siswa): berkas hasil dibagikan lewat WhatsApp/Drive; guru merekap semua berkas di **`#/rekap`** (tabel siswa, kesalahan E1–E8, beban kognitif, jurnal, ekspor CSV untuk `analisis_data.py`).
- Tanpa email atau data pribadi. Bergabung ke kelas cukup dengan kode kelas, nama panggilan, dan PIN.

**Untuk guru dan peneliti** *(nonaktif di mode khusus siswa; aktifkan dengan `VITE_FITUR_GURU=1` + server)*
- **Dasbor guru** (`#/guru`) untuk membuat kelas dan melihat tabel siswa (level, akurasi, petunjuk, kesalahan utama) serta distribusi kesalahan.
- Pengaturan per kelas untuk menyalakan/mematikan **prompt penjelasan diri**, **instrumen beban kognitif** (Paas & Leppink), dan **Tanya Sungi**.
- **Ekspor CSV anonim** (kode pseudonim), lalu diolah dengan `tools/analisis/analisis_data.py`.

## Struktur

```
backend/          Server Python (FastAPI + SQLModel): API & menyajikan hasil build frontend
frontend/         Aplikasi JavaScript (Vite + vite-plugin-pwa)
  src/engine/     Mesin matematika (berjalan di perangkat, offline)
  src/components/ Komponen tampilan (garis bilangan, papan tanda, latihan, soal cerita, …)
  src/views/      Halaman (beranda, modul, lab, alat, kelas, guru)
  public/konten/  Materi & soal (JSON)
tools/            Validasi bank soal (SymPy), ekspor soal acak
frontend/scripts/ Pembuat ikon aplikasi dari maskot Sungi (npm run ikon)
tools/analisis/   Analisis data penelitian (Aiken's V, SUS, N-gain, uji-t, beban kognitif)
docs/             Perencanaan & instrumen penelitian
Dockerfile        Satu image frontend + backend untuk deployment
```

## Membuka dari HP (satu jaringan dengan laptop)

1. Sambungkan laptop dan HP ke **Wi-Fi rumah atau hotspot HP yang sama** (bukan Wi-Fi umum, kos, atau kampus).
2. **Sekali saja per jaringan**, klik dua kali **`izinkan-akses-hp.bat`** dan pilih **Yes** saat Windows meminta izin Administrator, lalu ketik **Y**. Skrip ini menandai jaringan sebagai *Private* dan membuka port 8000 hanya untuk perangkat di jaringan yang sama.
3. Klik dua kali **`jalankan.bat`** (atau `.\jalankan.ps1` di PowerShell). Jendela akan menampilkan alamat seperti:
   ```
   Di laptop ini :  http://localhost:8000
   Dari HP       :  http://192.168.x.x:8000
   ```
4. Di HP, buka browser (Chrome) dan ketik alamat **Dari HP**. Biarkan jendela server tetap terbuka selama dipakai; tutup atau tekan Ctrl+C untuk berhenti.

Catatan:
- Alamat IP bisa berubah bila laptop pindah jaringan; selalu pakai alamat yang ditampilkan `jalankan.bat`.
- Setelah mengubah kode frontend, jalankan `.\jalankan.ps1 -Build` agar tampilan dibangun ulang.
- Lewat alamat `http://192.168…`, aplikasi **bisa dipakai** di HP tetapi **belum bisa diinstal** dan belum bisa *offline*, karena itu butuh HTTPS. Untuk itu aplikasi perlu di-*deploy* (lihat [panduan deployment](docs/perencanaan/10-instalasi-dan-deployment.md)).
- Bila HP tetap tidak bisa membuka: pastikan satu jaringan, alamat IP benar, dan jendela server masih berjalan. Beberapa Wi-Fi umum memblokir komunikasi antarperangkat (*client isolation*); gunakan hotspot HP.

## Menjalankan untuk Pengembangan (Windows / PowerShell)

Prasyarat: Python 3.12+, Node.js LTS, Git.

**1. Backend** (terminal pertama)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
copy .env.example .env          # lalu isi SECRET_KEY (dan GEMINI_API_KEY bila ingin Tanya Sungi)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
Dokumentasi API: http://localhost:8000/docs

**2. Frontend** (terminal kedua)
```powershell
cd frontend
npm install
npm run dev
```
Buka http://localhost:5173 (dari HP: `http://<IP-laptop>:5173`, alamatnya ditampilkan Vite sebagai *Network*). Permintaan `/api` otomatis diteruskan ke backend.

## Perintah Penting

| Perintah | Lokasi | Fungsi |
|----------|--------|--------|
| `npm test` | `frontend/` | 164 unit test: mesin, komponen, **validasi otomatis seluruh konten modul** |
| `npm run build` | `frontend/` | Build produksi ke `frontend/dist/` |
| `pytest -q` | `backend/` | 25 tes API (autentikasi, kelas, sinkron idempoten, dasbor, ekspor, Tanya Sungi) |
| `pytest -q tools/analisis` | akar | 13 tes rumus analisis terhadap nilai acuan |
| `python tools/validasi_soal.py` | akar | Periksa kunci & langkah bank soal dengan SymPy |
| `node tools/ekspor_soal_acak.mjs silang 100` lalu `python tools/validasi_soal.py "silang/soal-acak-*.json"` | akar | Periksa silang generator JavaScript dengan SymPy |
| `python tools/analisis/analisis_data.py --help` | akar | Analisis data uji coba |

## Mode Produksi

**Tanpa Docker** (satu server):
```powershell
cd frontend; npm run build; cd ..\backend
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

**Dengan Docker:**
```bash
docker build -t ptlsv-space .
docker run -p 8000:8000 -e SECRET_KEY="<acak>" -v ptlsv-space-data:/data ptlsv-space
```

**Netlify (khusus siswa, disarankan):** aplikasi + Tanya Sungi (Netlify Function) cukup di Netlify; isi `GEMINI_API_KEY` di pengaturan Netlify. Fitur guru dapat diaktifkan lagi dengan server Render + Neon (`render.yaml`) serta `API_URL` dan `VITE_FITUR_GURU=1`. Langkah lengkap di dokumen 10.

Agar dapat diinstal di HP, aplikasi harus diakses lewat **HTTPS**. Lihat [panduan deployment](docs/perencanaan/10-instalasi-dan-deployment.md).
