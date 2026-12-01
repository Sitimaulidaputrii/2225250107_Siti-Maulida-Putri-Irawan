# 06 — Desain UI/UX

## 6.1 Prinsip Tampilan (diturunkan dari EL03 & DS03)

1. **Satu tujuan per layar.** Setiap layar hanya meminta satu hal dari siswa.
2. **Teks pendek.** Maksimal ±2–4 kalimat per segmen; maksimal 2 kalimat penjelasan per langkah.
3. **Warna = makna.** Warna hanya dipakai untuk menandai suku x, konstanta, dan pembalikan tanda.
4. **Animasi hanya untuk matematika** (pencerminan di garis bilangan, perpindahan suku), durasi ≤ 400 ms, dapat dimatikan.
5. **Siswa mengendalikan tempo** — tidak ada hitung mundur, tidak ada perpindahan otomatis.
6. **Navigasi yang konsisten** — tombol utama selalu di bawah (mudah dijangkau ibu jari).

## 6.2 Peta Situs

```
Beranda (Galaxy Map)
├── ● Planet utama → modul berikutnya
├── Materi
│   ├── M0 Siap-Siap
│   ├── M1 Mengenal Pertidaksamaan
│   ├── M2 Garis Bilangan
│   ├── M3 Tambah & Kurang
│   ├── M4 Kali & Bagi  ★
│   ├── M5 Bentuk Beragam
│   ├── M6 Soal Cerita
│   │    (setiap modul: Materi → Contoh → Latihan → Cek Cepat)
│   └── Lab Garis Bilangan (eksplorasi)
├── Contoh   (semua contoh bertahap, dikelompokkan per modul)
├── Latihan  (Latihan Bebas + latihan & Cek Cepat per modul)
├── Progres
├── Sungi → Tanya Sungi (juga dari ikon 💬 di semua layar)
├── Kartu Aturan (dapat dibuka dari semua layar via ikon "?")
└── Pengaturan (ukuran huruf, mode gelap, kurangi animasi, gabung kelas)

Dasbor Guru (rute terpisah /guru)
├── Kelas Saya
├── Detail Kelas (tabel siswa, grafik kesalahan)
└── Ekspor Data
```

## 6.3 Wireframe Layar Utama (ponsel, 360 px)

### W1 — Beranda: *Galaxy Map*
```
┌──────────────────────────────┐
│ PtLSV Space          (💬)(?) │
├──────────────────────────────┤
│          Halo! 👋            │
│ Pilih planet untuk menjelajah│
│   (📘)  · · · · · ·  (🧩)    │
│ Materi ·  ╭──────╮  · Contoh │
│       ·   │LANJUT│   ·       │
│       ·   │  M2  │◜  ·       │  ← cincin = kemajuan
│       ·   ╰──────╯   ·       │
│   (⭐)  · · · · · ·  (✏️)    │
│ Progres              Latihan │
│                              │
│  (🐹 Butuh bantuan? Tanya aku!)│
│ ⚙️ Pengaturan · Tentang · Guru│
└──────────────────────────────┘
```
- **Satu planet utama** di tengah = modul berikutnya (ketuk → ringkasan modul). Cincin hijau di sekelilingnya menunjukkan kemajuan keseluruhan.
- **Empat planet menu** di **satu jalur orbit**: Materi (rute M0–M6 + Lab), Contoh (semua contoh bertahap), Latihan (Latihan Bebas + latihan & Cek Cepat tiap modul), Progres.
- **Sungi** di bawah peta membuka Tanya Sungi.
- Animasi ringan saja: garis orbit bergeser sangat pelan dan planet muncul sekali saat halaman dibuka. Keduanya mati bila *Kurangi animasi* aktif.
- Setiap halaman planet memakai kepala yang sama: tautan "← Peta galaksi", planet kecil berwarna menu tersebut, judul, dan satu baris keterangan.

### W2 — Contoh Bertahap
```
┌──────────────────────────────┐
│ ← Contoh 1 dari 2       (?)  │
├──────────────────────────────┤
│  −3x + 5 ≤ 11                │
│  −3x ≤ 6                     │
│    └ Kurangi kedua ruas 5.   │
│      Tanda tetap.            │
│  x ≥ −2      ⟵ (oranye)      │
│    └ Dibagi −3 (negatif)     │
│      → tanda DIBALIK.        │
│                              │
│  Langkah 3 dari 5  ●●●○○     │
├──────────────────────────────┤
│ [↺ Ulangi]  [Langkah berikut →]│
└──────────────────────────────┘
```
Catatan: langkah sebelumnya tetap terlihat (tidak hilang) agar siswa tidak perlu mengingat — mengurangi beban memori kerja.

### W3 — Lab Garis Bilangan
```
┌──────────────────────────────┐
│ ← Lab Garis Bilangan         │
├──────────────────────────────┤
│   2  <  6                    │
│ ──┼──┼──●──┼──┼──●──┼──      │
│   0     2        6           │
│                              │
│ Kalikan kedua bilangan dengan│
│ [ −1 ▾ ]   [ Terapkan ]      │
│                              │
│  −6  ?  −2                   │
│ ──●──┼──┼──┼──●──┼──┼──      │
│  −6        −2     0          │
│ Pilih tanda:  [<]  [>]       │
└──────────────────────────────┘
```

### W4 — Latihan (mode langkah)
```
┌──────────────────────────────┐
│ ← Level 3 · Soal 2      (?)  │
├──────────────────────────────┤
│  7 − x < 10                  │
│                              │
│ Langkah berikutnya:          │
│ ( ) Kurangi kedua ruas 7     │
│ ( ) Tambah kedua ruas x      │
│ ( ) Kalikan kedua ruas −1    │
│                              │
│ Hasil:  [ −x ] [<] [ 3 ]     │
├──────────────────────────────┤
│ [💡 Petunjuk] [📖 Contoh serupa]│
│ [         Periksa          ] │
└──────────────────────────────┘
```

### W5 — Input Jawaban Akhir
```
│ Jawaban:   x  [ ≥ ]  [ −2 ]  │
│ ┌────┬────┬────┬────┐        │
│ │ <  │ >  │ ≤  │ ≥  │        │
│ ├────┼────┼────┼────┤        │
│ │ 7  │ 8  │ 9  │ ⌫  │        │
│ │ 4  │ 5  │ 6  │ −  │        │
│ │ 1  │ 2  │ 3  │ /  │        │
│ │    │ 0  │ ,  │ OK │        │
│ └────┴────┴────┴────┘        │
```

### W6 — Umpan Balik
```
┌──────────────────────────────┐
│ Hampir! 🙂                   │
│ Hitunganmu benar (−2), tapi  │
│ kamu membagi dengan −3.      │
│ Apa yang terjadi pada tanda? │
│ [ Coba lagi ] [ Lihat langkah]│
└──────────────────────────────┘
```
Nada umpan balik: positif, spesifik, tanpa kata "SALAH" berukuran besar, tanpa suara dengung.

### W7 — Soal Cerita
```
┌──────────────────────────────┐
│ ← Soal Cerita 1   [🖍 Tandai] │
├──────────────────────────────┤
│ Budi membawa uang [Rp50.000].│
│ Ia membeli kotak pensil      │
│ [Rp14.000] dan beberapa buku │
│ tulis [Rp4.000] per buah.    │
│ Berapa [paling banyak] buku… │
├──────────────────────────────┤
│ ① Tandai  ② Diketahui  ③ Model│
│ ④ Selesaikan  ⑤ Tafsirkan    │
│ [       Lanjut ke ②       ]  │
└──────────────────────────────┘
```

### W8 — Prompt Penjelasan Diri
```
│ Mengapa ≤ berubah menjadi ≥? │
│ ( ) Karena dikurangi 5       │
│ ( ) Karena dibagi bil. negatif│
│ ( ) Karena hasilnya negatif  │
```

### W9 — Dasbor Guru (desktop)
```
┌───────────────────────────────────────────────────────────┐
│ Kelas IX-A  · Kode: K7Q2PX            [Ekspor CSV]         │
├──────────┬────────┬──────────┬──────────┬─────────────────┤
│ Siswa    │ Level  │ Akurasi  │ Petunjuk │ Kesalahan utama │
├──────────┼────────┼──────────┼──────────┼─────────────────┤
│ Nadia    │ L3     │ 72%      │ 9        │ E1 Lupa balik   │
│ Raka     │ L5     │ 91%      │ 2        │ E7 Model cerita │
├──────────┴────────┴──────────┴──────────┴─────────────────┤
│ Distribusi kesalahan kelas:  E1 ████████  E3 ████  E5 ██   │
└───────────────────────────────────────────────────────────┘
```

## 6.4 Panduan Gaya Visual (tema biru pastel)

| Elemen | Ketentuan |
|--------|-----------|
| Huruf antarmuka | **Nunito** (bulat, ramah, mudah dibaca), disimpan di dalam aplikasi agar tetap tampil *offline*; 17 px dasar, ≥ 20 px untuk baris aljabar |
| Huruf matematika | HTML + Unicode dengan warna bermakna (komponen `tampilMatematika`) |
| Warna latar | Biru pastel kalem `#CDDBF2` (tidak terlalu terang agar tidak silau) bergradasi ke ungu muda, dengan hiasan luar angkasa statis yang samar (bintang kecil, satu planet, satu bulan) di tepi layar dan di belakang kartu; hiasan hanya memakai warna yang lebih terang dari latar agar kontras teks tidak turun. Kartu putih bersudut membulat (18 px) dengan bayangan lembut |
| Permukaan sekunder | Biru pastel `#E6F0FF` (panel rumus, cek substitusi) |
| Teks | Biru gelap `#1D2940`; teks pendukung `#46546E` (kontras ≥ 4,5 : 1 di semua latar) |
| Warna primer (tombol) | Biru `#2654B3` dengan teks putih; tombol berbentuk kapsul |
| Suku x | Biru `#1A50C4` |
| Konstanta | Abu kebiruan `#46546E` |
| **Tanda dibalik** | Oranye `#A3350A` + ikon ⇄ (tidak hanya warna, demi siswa buta warna) |
| Benar / Perlu dicek | Hijau `#11682F` / Kuning tua `#845000` (hindari merah besar) |
| Stabilo | Kuning `#FDE68A` |
| Planet | **Hanya aksen.** Satu planet utama (gradasi biru → ungu) dan empat planet menu berwarna pastel yang serasi (Materi ungu muda, Contoh mint, Latihan jingga muda, Progres kuning muda). Lencana modul berwarna **menurut status** (biru muda = belum, mint = selesai, gradasi biru = berikutnya), bukan satu warna per modul, agar tidak terlalu ramai. Warna ini tidak dipakai di layar materi/latihan, sehingga tidak bertabrakan dengan warna bermakna matematika |
| Latar | Gradasi biru pastel dengan bintang kecil yang samar; planet dekoratif besar di latar dihapus agar planet di peta menjadi satu-satunya fokus |
| Ikon | Garis sederhana, satu set (mis. Lucide), tanpa ilustrasi dekoratif |
| Jarak | Kelipatan 8 px; ruang kosong cukup antar baris aljabar |

**Tema bawaan: "Biru malam".** Latar biru gelap-indigo bergradasi (`#131C44` → `#221D52`) dengan bintang samar, senada dengan planet utama; kartu `#1F2B60`, teks `#EEF2FF`, teks pendukung `#B6C1E2`. Warna bermakna dipertahankan dalam versi terang: suku x `#A9C6FF`, tanda dibalik `#FFB38E`, benar `#7FE8AB`, perlu dicek `#F9D06B`. Semua pasangan teks/latar ≥ 5,4 : 1. Tabel di atas adalah palet tema **Terang**, yang tetap dapat dipilih di Pengaturan (Tema: Biru malam / Terang / Ikuti HP).

### Maskot "Sungi"

Sungi adalah hamster matematika yang memegang kartu bersimbol. Ia dibuat sebagai SVG statis di [maskot.js](../../frontend/src/components/maskot.js), dan ikon aplikasi dibuat dari gambar yang sama (`npm run ikon`).

| Ekspresi | Kartu | Dipakai di |
|----------|-------|-----------|
| senang | ≥ | Sapaan beranda, logo, Kartu Aturan |
| hore | ✓ | Umpan balik benar, skor kuis tinggi, semua modul selesai |
| semangat | ↻ | Umpan balik "belum tepat" (menyemangati, tidak menyalahkan), skor kuis rendah |
| mikir | ? | Petunjuk, halaman tidak ditemukan, modul belum tersedia |

Aturan pemakaian (agar tetap sejalan dengan EL03/DS03 — "gambar secukupnya"):
1. **Tidak bergerak** (tanpa animasi) dan berukuran kecil (32–96 px).
2. **Tidak muncul** di layar materi, contoh langkah demi langkah, dan garis bilangan, tempat siswa paling membutuhkan fokus.
3. Pesan selalu ditulis sebagai teks. Sungi hanya hiasan (`aria-hidden`) dan tidak pernah menjadi satu-satunya pembawa informasi.
4. Selain logo kecil di bilah atas, umumnya hanya **satu** Sungi yang terlihat. Satu-satunya pengecualian: di latihan, petunjuk dan umpan balik bisa tampil bersamaan saat siswa mencoba lagi setelah membuka petunjuk.

### Tanya Sungi (pendamping AI)

```
┌──────────────────────────────┐
│ 🐹 Tanya Sungi           [✕] │
│ Sungi memakai kecerdasan     │
│ buatan dan bisa keliru…      │
│ ┌──────────────────────────┐ │
│ │ Soal: −3x + 5 ≤ 11       │ │
│ └──────────────────────────┘ │
│ Sungi: Hai! Tanyakan apa aja │
│ [Mulai dari mana?] [Kapan    │
│  tanda dibalik?]             │
│            Kamu: aku bingung │
│ Sungi: Coba kurangi dulu…    │
│ [ Tulis pertanyaanmu… ][Kirim]│
└──────────────────────────────┘
```
- Dibuka dari tombol **💬** di bilah atas (di samping **?**). Tombol hanya muncul bila server punya kunci Gemini dan guru tidak mematikannya.
- **Soal yang sedang dikerjakan ditampilkan di atas percakapan** sehingga siswa tidak perlu mengingatnya.
- Tiga **pertanyaan cepat** sesuai keadaan (soal aktif / contoh / tanpa soal) mengurangi beban mengetik.
- Saat **offline** muncul ajakan membuka Kartu Aturan; saat **Cek Cepat** kolom tanya dikunci.

## 6.5 Aksesibilitas

- Target sentuh ≥ 44×44 px; tombol utama selebar layar.
- Semua informasi warna juga dinyatakan dengan ikon/teks.
- Dukungan pembaca layar: `aria-label` pada ekspresi matematika (mis. "minus tiga x kurang dari atau sama dengan enam").
- Opsi **Kurangi animasi** mengikuti `prefers-reduced-motion`.
- Pengaturan ukuran huruf: normal / besar / sangat besar.

## 6.6 Rencana Uji Kegunaan Prototipe

- Prototipe kertas/Figma diuji pada 3–5 siswa dengan metode *think-aloud* sebelum pengodean penuh.
- Tugas uji: menemukan contoh M4, menyelesaikan 1 soal L3, menandai soal cerita, membuka kartu aturan.
- Catat: waktu, kesalahan navigasi, ekspresi bingung, komentar "terlalu ramai".
