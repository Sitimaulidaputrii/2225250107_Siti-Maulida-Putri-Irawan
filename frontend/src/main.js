import '@fontsource/nunito/latin-400.css';
import '@fontsource/nunito/latin-600.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-800.css';
import './styles/main.css';
import './styles/komponen.css';
import './styles/tema.css';
import { registerSW } from 'virtual:pwa-register';
import { bukaKartuAturan } from './components/kartuAturan.js';
import { siapkanPendamping } from './components/pendamping.js';
import { kosongkanKonteks } from './pendamping/konteks.js';
import { buatRouter, parseRute } from './router.js';
import { beranda } from './views/beranda.js';
import { berlatih, contoh, materi } from './views/hub.js';
import { rekap } from './views/rekap.js';
import { tentang, tidakDitemukan } from './views/lainnya.js';
import { modul } from './views/modul.js';
import { lab } from './views/lab.js';
import { latihanBebas, pengaturan, progres } from './views/alat.js';
import { dasborGuru } from './views/guru.js';
import { FITUR_GURU } from './fitur.js';
import { ambilPengaturan, terapkanTampilan } from './pengaturan.js';
import { mulaiSinkronOtomatis, sinkronNanti } from './sync.js';

ambilPengaturan().then(terapkanTampilan);
document.getElementById('tombol-aturan').addEventListener('click', bukaKartuAturan);
siapkanPendamping(document.getElementById('tombol-sungi'));

// Konteks Tanya Sungi dikosongkan SEBELUM halaman baru dirender (pendengar ini didaftarkan lebih dulu)
const konteksDariRute = () => kosongkanKonteks(parseRute(location.hash).nama);
window.addEventListener('hashchange', konteksDariRute);
konteksDariRute();

buatRouter(
  {
    beranda,
    materi,
    contoh,
    berlatih,
    rekap,
    modul,
    lab,
    latihan: latihanBebas,
    progres,
    pengaturan,
    ...(FITUR_GURU ? { guru: dasborGuru } : {}),
    tentang,
    tidakDitemukan,
  },
  document.getElementById('app'),
);

// --- Sinkron data ke server (bila siswa tergabung ke kelas) ---
if (FITUR_GURU) {
  mulaiSinkronOtomatis();
  window.addEventListener('percobaan-baru', () => sinkronNanti());
}

// --- Status jaringan ---
const lencana = document.getElementById('status-jaringan');
const perbaruiJaringan = () => (lencana.hidden = navigator.onLine);
window.addEventListener('online', perbaruiJaringan);
window.addEventListener('offline', perbaruiJaringan);
perbaruiJaringan();

// --- Service worker & pemberitahuan versi baru ---
const toast = document.getElementById('pesan-pembaruan');
const perbaruiSW = registerSW({
  onNeedRefresh() {
    toast.hidden = false;
  },
});
document.getElementById('tombol-muat-ulang').addEventListener('click', () => perbaruiSW(true));

// --- Minta penyimpanan permanen agar progres tidak dihapus browser ---
navigator.storage?.persist?.().catch(() => {});
