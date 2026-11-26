/**
 * Konteks belajar yang sedang dilihat siswa, dibaca oleh pendamping AI "Tanya Sungi".
 * Halaman & komponen mengisinya (modul, bagian, soal aktif); router mengosongkannya
 * setiap kali siswa berpindah halaman.
 *
 * Kunci jawaban & langkah berasal dari mesin matematika aplikasi, sehingga Sungi
 * tidak perlu menghitung sendiri.
 */
import { teksRapi } from '../ui/matematika.js';

let konteks = {};
const pendengar = new Set();

export function aturKonteks(perubahan) {
  konteks = { ...konteks, ...perubahan };
  pendengar.forEach((f) => f(konteks));
}

export function kosongkanKonteks(halaman) {
  konteks = { halaman };
  pendengar.forEach((f) => f(konteks));
}

export const ambilKonteks = () => konteks;

/** Dipanggil setiap konteks berubah; mengembalikan fungsi untuk berhenti mendengar. */
export function dengarKonteks(f) {
  pendengar.add(f);
  return () => pendengar.delete(f);
}

/** Mengisi konteks dari objek soal hasil generator ({ soal, langkah }). */
export function aturSoalAktif(soal, { sudahSelesai = false } = {}) {
  aturKonteks({
    soal: teksRapi(soal.soal),
    jawaban: teksRapi(soal.langkah.at(-1)?.ekspresi ?? ''),
    langkah: soal.langkah.map((l) => teksRapi(l.ekspresi)).slice(0, 10),
    sudahSelesai,
    salahTerakhir: null,
  });
}
