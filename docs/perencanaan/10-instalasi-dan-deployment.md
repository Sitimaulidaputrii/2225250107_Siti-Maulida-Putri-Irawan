# 10 — Panduan Instalasi & Deployment

## 10.1 Menyiapkan Lingkungan Pengembangan (Windows)

| Perangkat lunak | Versi | Kegunaan |
|-----------------|-------|----------|
| Python | 3.12+ (sudah terpasang di laptop: 3.14) | Backend & alat konten |
| Node.js | LTS terbaru (22.x atau lebih baru) | Menjalankan Vite (frontend) |
| Git | terbaru | Versi kode |
| VS Code | terbaru | Editor (ekstensi: Python, ESLint, Prettier) |
| Google Chrome | terbaru | Uji PWA & DevTools |

## 10.2 Menjalankan Secara Lokal

**Backend (Python/FastAPI):**
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
copy .env.example .env      # lalu isi SECRET_KEY
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# Dokumentasi API: http://localhost:8000/docs
```

**Frontend (JavaScript/Vite):**
```powershell
cd frontend
npm install
npm run dev
# Buka: http://localhost:5173
```

**Alat konten:**
```powershell
pip install sympy jsonschema
python tools/validasi_soal.py frontend/public/konten/soal-L*.json
```

**Menguji di HP pada jaringan Wi-Fi/hotspot yang sama:** klik dua kali `izinkan-akses-hp.bat` sekali per jaringan (membuka firewall untuk jaringan lokal), lalu `jalankan.bat`, kemudian buka alamat "Dari HP" yang ditampilkan di Chrome HP. Server Vite (`npm run dev`) juga sudah melayani jaringan lokal (`server.host: true`) di port 5173. Penjelasan lengkap ada di README bagian *Membuka dari HP*. *Catatan:* fitur instal & *service worker* memerlukan HTTPS (kecuali `localhost`); untuk uji instal di HP gunakan versi yang sudah di-*deploy* atau terowongan HTTPS (mis. Cloudflare Tunnel / ngrok).

## 10.3 Pilihan Deployment

### Opsi A (disarankan untuk awal) — Satu server
FastAPI melayani **API** sekaligus **file statis hasil build frontend**:
```python
# backend/app/main.py (potongan)
from fastapi.staticfiles import StaticFiles
app.mount("/", StaticFiles(directory="../frontend/dist", html=True), name="web")
# daftarkan router /api/... SEBELUM baris mount di atas
```
Langkah:
1. `npm run build` → menghasilkan `frontend/dist/`.
2. Deploy folder proyek ke layanan hosting Python yang mendukung HTTPS (mis. Render, Railway, PythonAnywhere, atau VPS kampus).
3. Atur variabel lingkungan: `SECRET_KEY`, `DATABASE_URL`, `CORS_ORIGINS`, dan (opsional, untuk Tanya Sungi) `GEMINI_API_KEY`.

Kelebihan: satu domain, tidak ada masalah CORS, mudah dikelola.

### Opsi B — Terpisah
- **Frontend statis:** Netlify / Cloudflare Pages / GitHub Pages / Vercel (HTTPS otomatis, gratis).
- **Backend:** Render / Railway / PythonAnywhere.
- Atur `CORS_ORIGINS` di backend ke domain frontend.

Kelebihan: frontend sangat cepat dan tetap hidup walau backend sedang tidur (siswa tetap bisa belajar *offline*).

> Ketentuan paket gratis layanan hosting sering berubah (mis. server "tidur" setelah tidak aktif). Periksa kebijakan terbaru sebelum uji coba, dan uji sehari sebelum dipakai di kelas.

### Opsi C — Docker (satu image, paling mudah dipindah antar hosting)
`Dockerfile` di akar proyek mem-build frontend lalu memasangnya bersama FastAPI:
```bash
docker build -t ptlsv-space .
docker run -p 8000:8000 -e SECRET_KEY="<teks acak 48 karakter>" -e GEMINI_API_KEY="<kunci Gemini>" -v ptlsv-space-data:/data ptlsv-space
```
Hampir semua layanan hosting (Render, Railway, Fly.io, VPS) dapat menjalankan image ini langsung dari repositori GitHub. Basis data SQLite disimpan di volume `/data`; pastikan layanan yang dipilih menyediakan **disk permanen**, atau gunakan PostgreSQL.

**Basis data:** SQLite cukup untuk uji coba 1–2 kelas. Jika host tidak menyimpan file secara permanen (beberapa layanan gratis menghapus disk saat *restart*), gunakan PostgreSQL terkelola (mis. Neon, Supabase, atau PostgreSQL dari layanan host). Untuk PostgreSQL, tambahkan `psycopg[binary]` ke `backend/requirements.txt` dan isi `DATABASE_URL=postgresql+psycopg://user:sandi@host:5432/tandatepat`.

### Langkah Deploy Utama: Netlify (aplikasi khusus siswa)

Mode bawaan aplikasi adalah **khusus siswa**: tanpa dasbor guru, gabung kelas, dan sinkron data. Semua materi, contoh, latihan, Lab, progres, dan jurnal berjalan di perangkat siswa. **Tanya Sungi** berjalan sebagai **Netlify Function** (`frontend/netlify/functions/pendamping.mjs`) dengan instruksi yang sama persis dengan versi server Python. Jadi **cukup Netlify, tanpa Render maupun basis data**.

1. Daftar di https://netlify.com dengan akun GitHub → *Add new site* → *Import an existing project* → GitHub → pilih repositori ini. Pengaturan build terbaca dari `netlify.toml`.
2. Sebelum atau sesudah deploy pertama: *Site configuration* → *Environment variables* → *Add a variable* → **`GEMINI_API_KEY`** = kunci Gemini (centang *Contains secret values*).
3. *Deploys* → *Trigger deploy* → *Deploy site*. Setelah selesai, aplikasi tersedia di `https://<nama>.netlify.app` (nama dapat diganti di *Domain management*).
4. Uji: buka `https://<nama>.netlify.app/api/pendamping/status` → harus `{"aktif":true}`; lalu buka aplikasi di HP, coba **Instal** dan **Tanya Sungi**.

Data belajar setiap siswa tersimpan di HP-nya sendiri (IndexedDB) dan tidak dikirim ke mana pun, kecuali pertanyaan Tanya Sungi yang dikirim ke Gemini tanpa identitas.

**Melihat hasil belajar siswa (tanpa server):** siswa menekan **Progres → Kirim hasilku ke guru** (berkas `hasil-<kelas>-<nama>-<tanggal>.json` lewat WhatsApp/Drive/unduh); guru membuka **`/#/rekap`** dan memuat semua berkas → tabel siswa, distribusi kesalahan, beban kognitif, jurnal, dan ekspor CSV (kolom sama dengan dasbor guru, kode pseudonim). Berkas diolah di browser guru saja. Panduan kelas: instrumen 07 §4a.

**Mengaktifkan kembali fitur guru (opsional, untuk pengumpulan data penelitian):** jalankan server FastAPI + basis data (langkah Render + Neon di bawah), lalu di Netlify tambahkan `API_URL` = alamat server dan `VITE_FITUR_GURU` = `1`, kemudian deploy ulang. `/api/*` akan diteruskan ke server itu; menu *Untuk guru* dan *Gabung kelas* muncul kembali.

### (Opsional) Server Guru: Render + Neon (gratis)

Render menjalankan aplikasi (dibangun dari `Dockerfile` sesuai `render.yaml`); Neon menyimpan data guru & siswa secara permanen (PostgreSQL). Penyimpanan file di Render gratis **tidak permanen**, jadi basis data **harus** di luar Render.

1. **Basis data (Neon).** Daftar di https://neon.tech (bisa masuk dengan akun GitHub) → *Create project* → region **Asia Pacific (Singapore)** → salin *connection string* (`postgresql://…neon.tech/neondb?sslmode=require`).
   *Alternatif Supabase:* https://supabase.com → *New project* → region Singapore → *Connect* → salin **Session pooler** (bukan *Direct connection*, karena Render tidak mendukung IPv6).
2. **Aplikasi (Render).** Daftar di https://render.com dengan akun GitHub → *New* → **Blueprint** → pilih repositori ini → Render membaca `render.yaml`.
3. Saat diminta, isi **`DATABASE_URL`** dengan alamat dari langkah 1 dan **`GEMINI_API_KEY`** dengan kunci Gemini (boleh dikosongkan bila Tanya Sungi tidak dipakai). `SECRET_KEY` dibuat otomatis.
4. Klik *Apply*. Build pertama ±5–10 menit. Setelah status **Live**, aplikasi tersedia di `https://ptlsv-space.onrender.com` (atau nama serupa).
5. Uji: buka `/api/kesehatan` (harus `{"status":"ok"}`), lalu buka aplikasi di HP dan coba **Instal**.

Catatan:
- Paket gratis Render **tertidur** setelah ±15 menit tanpa pengunjung; kunjungan berikutnya menunggu ±30–60 detik. Untuk uji coba di kelas, buka aplikasi beberapa menit sebelum pelajaran dimulai.
- Setiap `git push` ke cabang `main` memicu deploy ulang otomatis.
- Kunci rahasia (`SECRET_KEY`, `DATABASE_URL`, `GEMINI_API_KEY`) hanya diisi di dasbor Render, **tidak** di GitHub.

## 10.4 Cara Siswa Menginstal Aplikasi (tanpa Play Store / App Store)

Buat lembar panduan bergambar berisi langkah berikut + **kode QR** menuju alamat aplikasi.

**Android (Chrome):**
1. Pindai kode QR atau buka alamat aplikasi di Chrome.
2. Ketuk tombol **"Instal Aplikasi"** di halaman, atau menu ⋮ → **Instal aplikasi** / **Tambahkan ke layar utama**.
3. Ikon PtLSV Space muncul di layar utama; buka sekali saat ada internet agar semua materi tersimpan untuk *offline*.

**iPhone/iPad (Safari):**
1. Buka alamat aplikasi di **Safari**.
2. Ketuk ikon **Bagikan** (kotak dengan panah ke atas) → **Tambahkan ke Layar Utama** → **Tambah**.

**Laptop/PC (Chrome atau Edge):**
- Klik ikon instal (⊕ / monitor dengan panah) di ujung kanan bilah alamat → **Instal**.

## 10.5 (Opsional) File APK untuk Dipasang Manual

Jika sekolah meminta file `.apk` (mis. untuk HP yang dibagikan sekolah):
1. Pastikan PWA sudah ter-*deploy* di HTTPS dan lolos audit Lighthouse.
2. Buka **PWABuilder** (pwabuilder.com) → masukkan URL aplikasi → pilih **Android** → unduh paket. Alternatif berbasis baris perintah: **Bubblewrap** (Google) yang membuat *Trusted Web Activity*.
3. Unggah file `assetlinks.json` yang dihasilkan ke `/.well-known/assetlinks.json` di domain aplikasi agar bilah alamat browser tidak muncul.
4. Bagikan file `.apk`; di HP siswa aktifkan **Izinkan dari sumber ini** saat memasang.

APK ini tetap memuat aplikasi web yang sama, sehingga pembaruan cukup dilakukan di server — tidak perlu membagikan APK baru.

## 10.6 Daftar Periksa Sebelum Uji Coba di Kelas

- [ ] Aplikasi dapat dibuka via HTTPS dan diinstal di ≥ 2 HP Android berbeda.
- [ ] Mode pesawat: materi, contoh, dan latihan tetap berjalan.
- [ ] Kode kelas sudah dibuat; akun guru siap.
- [ ] Semua soal lolos `validasi_soal.py`.
- [ ] Lembar panduan instal + kode QR dicetak.
- [ ] Rencana cadangan bila internet sekolah lambat: siswa menginstal di rumah sehari sebelumnya, atau guru menyiapkan *hotspot*.
- [ ] Surat izin & persetujuan orang tua lengkap.
