// 内容页片段：giveaway · id
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Drop kode aktivasi gratis",
  "lede": "Setiap drop melepas sejumlah kode aktivasi terbatas. Lewati verifikasi manusia, ketuk sekali — hanya pemenang yang melihat kodenya. Siapa cepat, dia dapat.",
  "status": {
    "loading": "Memeriksa status drop…",
    "none": "Belum ada drop yang berjalan. Cek lagi nanti.",
    "scheduled": "Drop berikutnya dimulai dalam",
    "active": "Drop berlangsung — siapa cepat dia dapat",
    "paused": "Drop dijeda — cek lagi nanti",
    "ended": "Drop ini sudah berakhir",
    "soldOut": "Semua kode di drop ini sudah habis",
    "unavailable": "Layanan drop sementara tidak tersedia. Muat ulang sebentar lagi.",
    "turnstileMissing": "Verifikasi manusia belum dikonfigurasi, jadi klaim sementara ditutup.",
    "turnstileLoading": "Memuat verifikasi manusia…"
  },
  "labels": {
    "masked": "Kode hanya muncul untuk pemenang — orang lain tidak bisa melihatnya",
    "maskedHint": "Satu ketukan mengambil satu kode. Siapa cepat dia dapat.",
    "remaining": "Tersisa",
    "claimed": "Diambil",
    "activated": "Sudah diaktifkan",
    "unit": "kode",
    "dailyRule": "{{daily}} kode per hari · {{days}} hari",
    "nextDrop": "Gelombang berikutnya: {{time}}",
    "startsAt": "Gelombang pertama: {{time}}",
    "latestClaimed": "Kode terakhir: diambil — menunggu aktivasi di AiBOX",
    "latestActivated": "Kode terakhir: diaktifkan ✓",
    "latestNone": "Belum ada yang mengklaim — jadilah yang pertama",
    "verified": "Terverifikasi",
    "verifying": "Memverifikasi…",
    "turnstileHint": "Verifikasi manusia singkat melawan bot. Hanya satu detik.",
    "beforeStart": "Drop belum dimulai. Hitung mundur berjalan.",
    "liveNow": "Tersedia sekarang — ketuk untuk klaim",
    "waitNext": "Gelombang berikutnya dalam"
  },
  "timezones": {
    "label": "Zona waktu tampilan",
    "hint": "Acara diatur oleh pengelola dalam waktu Beijing; semua waktu di halaman ini dikonversi ke zona yang dipilih (default UTC).",
    "utc": "UTC",
    "beijing": "Beijing",
    "tokyo": "Tokyo",
    "london": "London",
    "berlin": "Berlin",
    "newYork": "New York",
    "losAngeles": "Los Angeles",
    "sydney": "Sydney"
  },
  "claim": {
    "badge": "Kamu dapat!",
    "button": "Klaim satu kode",
    "busy": "Mengklaim…",
    "codeLabel": "Kode aktivasi Anda",
    "codeHint": "Hanya ditampilkan untuk Anda dan hanya sekali di layar ini. Salin sekarang — keluar atau memuat ulang halaman tidak akan menampilkannya lagi.",
    "copy": "Salin kode",
    "copied": "Tersalin",
    "stepsH": "Aktifkan dalam tiga langkah",
    "steps": [
      "Buka AiBOX → Pengaturan → Aktivasi.",
      "Tempel kode aktivasi 8 karakter ini ke kolom yang tersedia.",
      "Tekan Aktifkan. Mesin ini terbuka; simpan kodenya untuk pemulihan nanti."
    ],
    "warning": "Jangan bagikan kode ini. Satu kode hanya membuka satu mesin — kalau orang lain memakainya duluan, kode itu tidak berfungsi untuk Anda."
  },
  "errors": {
    "turnstile-failed": "Verifikasi manusia tidak lolos. Selesaikan verifikasi lalu coba lagi.",
    "rate-limited": "Terlalu banyak percobaan dari jaringan Anda. Tunggu {{minutes}} menit lalu coba lagi.",
    "session-required": "Sesi halaman Anda kedaluwarsa. Muat ulang halaman dan verifikasi lagi.",
    "already-claimed": "Anda sudah mengklaim satu kode di drop ini. Biarkan yang berikutnya untuk orang lain!",
    "ip-limit": "Jaringan ini sudah mencapai batas klaim untuk drop ini.",
    "daily-empty": "Gelombang hari ini baru saja habis. Kembali lagi saat jadwal berikutnya.",
    "sold-out": "Semua kode di drop ini sudah diklaim.",
    "not-started": "Drop belum dimulai.",
    "paused": "Drop sedang dijeda.",
    "ended": "Drop ini sudah berakhir.",
    "no-campaign": "Saat ini tidak ada drop yang berjalan.",
    "bad-request": "Permintaan tidak berhasil. Muat ulang halaman lalu coba lagi.",
    "unavailable": "Layanan drop sementara tidak tersedia. Coba lagi sebentar lagi.",
    "generic": "Ada yang salah. Muat ulang halaman lalu coba lagi."
  },
  "rulesH": "Cara kerja drop",
  "rules": [
    "Setiap hari gelombang hari itu dilepas pada jadwal (ditampilkan dalam zona waktu yang dipilih; default UTC). Kode yang belum diambil tetap tersedia sampai habis.",
    "Lulus verifikasi manusia, lalu ketuk \"Klaim satu kode\". Hanya orang yang mengklaim yang melihat kodenya.",
    "Satu kode membuka satu mesin — masukkan di AiBOX → Pengaturan → Aktivasi.",
    "Kode gratis adalah kode aktivasi AiBOX biasa dalam batch khusus; kode yang dibeli atau dibagikan normal tidak terpengaruh."
  ],
  "footerNote": "Satu kode untuk satu mesin. Kode gratis adalah kode AiBOX biasa dari batch khusus dan tidak memengaruhi kode berbayar. Acara diatur dalam waktu Beijing; halaman ini mengonversi semua waktu ke zona yang dipilih (default UTC).",
  "back": "Kembali ke beranda"
},
};
export default part;
