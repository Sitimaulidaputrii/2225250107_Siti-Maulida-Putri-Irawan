/**
 * Sakelar fitur saat build.
 * FITUR_GURU (bawaan: mati) → aplikasi KHUSUS SISWA: tanpa dasbor guru, gabung kelas, dan sinkron data.
 * Untuk mengaktifkan lagi (butuh server FastAPI + basis data): build dengan VITE_FITUR_GURU=1,
 * mis. di Netlify: Site configuration → Environment variables → VITE_FITUR_GURU = 1.
 */
export const FITUR_GURU = import.meta.env?.VITE_FITUR_GURU === '1';
