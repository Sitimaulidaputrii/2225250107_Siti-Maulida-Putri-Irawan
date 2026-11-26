# 11 — Model Pembelajaran *Rigorous Mathematical Thinking* (RMT)

Sumber utama: Kinard, J. T., Sr., & Kozulin, A. (2008). *Rigorous Mathematical Thinking: Conceptual Formation in the Mathematics Classroom*. Cambridge University Press.

## 11.1 Posisi RMT dan Teori Beban Kognitif

| | Peran dalam aplikasi | Pertanyaan yang dijawab |
|---|---|---|
| **RMT** (Vygotsky + Feuerstein) | **Model pembelajaran**: alur belajar, cara memediasi, dan siklus berpikir siswa | *Bagaimana* siswa membentuk konsep ilmiah pertidaksamaan secara ketat (*rigorous*)? |
| **Teori Beban Kognitif** (dok. 02) | **Prinsip desain tampilan**: berapa banyak yang ditampilkan sekaligus, urutan, dan bentuk bantuan | *Seberapa banyak* yang bisa diproses siswa tanpa kewalahan? |

Keduanya saling melengkapi. RMT menuntut siswa aktif mengamati, merencanakan, memvalidasi, dan merefleksi. CLT memastikan tuntutan itu diberikan **satu langkah per layar, dengan teks pendek, dan memudar** seiring meningkatnya kemahiran (temuan wawancara S01: EL03, EL04, DS02). Contoh nyata: pertanyaan "Amati" (RMT) berupa **satu pilihan dua opsi** (CLT), dan hanya muncul di fase berbantuan (*expertise reversal*, D21).

## 11.2 Pemetaan Komponen RMT → Fitur Aplikasi

| Komponen RMT (ringkasan buku) | Wujud di aplikasi | Lokasi |
|---|---|---|
| **MLE – Intensionalitas** (guru sengaja mengarahkan perhatian pada tujuan) | Kartu **🎯 Tujuan** di awal setiap modul | Ringkasan modul (`kartuMle`) |
| **MLE – Makna** (alasan & pentingnya materi; dari konsep sehari-hari ke konsep ilmiah) | Kartu **💡 Mengapa penting?** — mis. "minimal 17 tahun" → ≥; urutan tercermin di garis bilangan → tanda dibalik | Ringkasan modul; `konten.rmt.makna` |
| **Alat psikologis spesifik matematika** (tanda/simbol, organizer grafis, rumus, bahasa matematika) | **🧰 Alat berpikir** per modul; garis bilangan interaktif & Lab; papan tanda; tabel Diketahui–Ditanya–Model; bagian **Bahasa matematika** di Kartu Aturan | Ringkasan modul, Lab, Kartu Aturan |
| **Learning Activity – Analisis tugas & Perencanaan** | **🔎 Amati**: sebelum mengerjakan, siswa memutuskan apakah nanti kedua ruas dibagi/dikali bilangan negatif (ciri struktur yang menentukan strategi) | Latihan, fase *lengkapi 1* & *lengkapi 2* |
| **Fungsi kognitif fase Input** (persepsi jelas, mengumpulkan data dengan tepat) | Pertanyaan Amati; alat stabilo pada soal cerita | Latihan, M6 |
| **Fungsi kognitif fase Elaborasi** (hubungan sebab-akibat, penalaran hipotetis) | Memilih operasi langkah demi langkah; Lab: menebak tanda lalu melihat pencerminan | Latihan, Lab |
| **Fungsi kognitif fase Output** (menghindari coba-coba, presisi simbol) | Papan tanda (bukan ketik bebas); diagnosis E1–E8 menunjuk kesalahan spesifik | Latihan, kuis |
| **Siklus Representasi → Manipulasi → Validasi** | Soal (representasi) → langkah (manipulasi) → **✔️ Uji jawabanmu**: siswa memilih bilangan di dalam/di luar himpunan, aplikasi menunjukkan substitusi di soal awal beserta kesimpulannya | Latihan, setelah jawaban benar |
| **Refleksi / metakognisi / regulasi diri** | Prompt penjelasan diri "Mengapa tandanya dibalik?"; **📝 Jurnal refleksi** di akhir modul (dengan pembuka kalimat); jurnal tampil di Progresku | Latihan, akhir modul, Progresku |
| **MLE – Transendensi** (melampaui soal yang sedang dikerjakan ke prinsip umum) | Kartu **🎒 Bawa pulang** di akhir modul; Sungi mengaitkan soal yang sudah selesai dengan prinsip umum | Akhir modul, Tanya Sungi |
| **MLE – Resiprositas & pertanyaan terpimpin** (*mediated questioning*) | **Tanya Sungi** diinstruksikan sebagai mediator MLE: memusatkan perhatian pada satu hal, mengakhiri dengan pertanyaan, mendiagnosis fase Input/Elaborasi/Output, dan mendorong validasi | Tanya Sungi |
| **Asesmen dinamis** (*sandwich*: uji – mediasi – uji ulang; *cake*: petunjuk bertahap) | **Cek Cepat → Kartu Ringkas (remedial) → Cek Cepat ulang** (*sandwich*); **petunjuk 3 tingkat** di latihan (*cake*) | Kuis, latihan |
| **ZPD – fungsi yang sedang berkembang** | Latihan adaptif 5 level dengan pemudaran bantuan: contoh → lengkapi → mandiri | Latihan |
| **Konsep sehari-hari ↔ konsep ilmiah** | Soal cerita konteks sehari-hari (M6) dan kartu Makna di setiap modul | M1, M6, kartu MLE |
| **Modifikasi kognitif struktural** (kemampuan dapat berkembang) | Umpan balik yang memuji usaha/strategi, bukan kepintaran; "Hampir!" alih-alih "Salah" | Seluruh umpan balik, Tanya Sungi |

## 11.3 Sintaks Pembelajaran RMT dalam Aplikasi

**Tingkat modul**

```
🎯 Tujuan · 💡 Makna · 🧰 Alat berpikir      (intensionalitas, makna, alat psikologis)
        ↓
Materi → Contoh → Contoh berpasangan          (pembentukan konsep dengan alat simbolik)
        ↓
Latihan berjenjang (siklus berpikir, di bawah) (Learning Activity, ZPD)
        ↓
Cek Cepat → remedial → Cek Cepat ulang         (asesmen dinamis)
        ↓
🎒 Bawa pulang · 📝 Jurnal refleksi             (transendensi, metakognisi)
```

**Tingkat soal (siklus berpikir)**

| Tahap | Yang dilakukan siswa | Fungsi kognitif / RMT | Muncul di fase |
|---|---|---|---|
| 🔎 **Amati** | Memutuskan apakah kedua ruas nanti dibagi/dikali bilangan negatif | Input, analisis tugas, perencanaan | lengkapi 1, lengkapi 2 |
| ✏️ **Kerjakan** | Memilih operasi tiap langkah, lalu menulis hasil dengan papan tanda | Elaborasi (manipulasi), Output | semua |
| ✔️ **Uji** | Mengganti x dengan bilangan di dalam & di luar himpunan | Validasi, rigor | semua (opsional, satu ketukan) |
| 💭 **Refleksi** | Menjawab "Mengapa tandanya dibalik?" | Metakognisi | fase berbantuan, soal dengan tanda dibalik |

Di fase **mandiri**, tahap Amati tidak ditampilkan: siswa diharapkan merencanakan sendiri (mediasi memudar menuju *self-regulated learner*).

## 11.4 Peta Kognitif (*Cognitive Map*) Tugas Utama

Contoh analisis tugas inti M4 "Selesaikan −3x + 5 ≤ 11" dengan 7 dimensi Peta Kognitif Feuerstein:

| Dimensi | Analisis |
|---|---|
| Isi | Pertidaksamaan linear satu variabel; perkalian/pembagian dengan bilangan negatif |
| Modalitas | Simbolik (aljabar) + grafis (garis bilangan) + verbal (penjelasan langkah) |
| Operasi mental | Identifikasi koefisien, pembandingan (positif/negatif), inferensi logis (tanda dibalik), validasi |
| Fungsi kognitif prasyarat | Persepsi tanda yang tepat (Input), hubungan sebab-akibat (Elaborasi), presisi simbol (Output) |
| Kompleksitas | 2 langkah, 1 di antaranya membalik tanda |
| Abstraksi | Sedang: bilangan konkret, tetapi aturan berlaku umum |
| Efisiensi | Ditingkatkan bertahap lewat fading; tidak ada batas waktu (D19) |

## 11.5 Implikasi bagi Penelitian

- **Rumusan judul** dapat menyebut keduanya, mis. "Pengembangan Aplikasi Pembelajaran PtLSV Berbasis *Rigorous Mathematical Thinking* dengan Memperhatikan Beban Kognitif Siswa".
- **Instrumen yang sudah ada tetap dipakai**: Paas & Leppink (beban kognitif), angket respon, pretest–posttest.
- **Data RMT tambahan yang tersedia:** jurnal refleksi siswa (di perangkat siswa, dapat dibaca saat wawancara pasca-uji) dan percakapan siswa dengan guru tentang siklus Amati–Uji. Disarankan menambahkan pada pedoman wawancara pasca-uji (instrumen 06) pertanyaan seperti: *"Sebelum menghitung, apa yang kamu amati dulu?"* dan *"Bagaimana kamu tahu jawabanmu benar?"* untuk melihat internalisasi alat psikologis.
- **Validasi ahli materi** sebaiknya juga menilai kesesuaian kartu Makna, Alat berpikir, dan Bawa pulang setiap modul dengan prinsip MLE.
- **Catatan:** dalam RMT asli, mediator utama adalah **guru**. Aplikasi hanya meniru sebagian peran itu (kartu MLE, pertanyaan terpimpin, Tanya Sungi); peran guru di kelas tetap disarankan, misalnya membahas jurnal refleksi bersama.
