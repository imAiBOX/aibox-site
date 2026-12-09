// 内容页片段：gatekeeper · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS bilang app tidak bisa diverifikasi',
    lede:
      'Saat pertama kali membuka AiBOX di Mac, macOS menghentikannya. Ini bukan peringatan virus. Empat langkah dan selesai.',
    intro: 'Kapan munculnya?',
    introBody:
      'Hanya saat pertama kali Anda membuka app hasil unduhan. macOS belum mengenal pengembang ini, jadi ia meminta Anda memastikan sekali lagi.',
    stepsH: 'Empat langkah',
    steps: [
      {
        t: 'Klik kanan app di Applications',
        d:
          'Buka Finder → Applications, cari AiBOX, lalu klik sambil menahan tombol Control (atau klik dengan dua jari) dan pilih «Buka». Klik dua kali biasa hanya akan gagal.',
      },
      {
        t: 'Klik «Buka» di kotak dialog',
        d:
          'Pesannya bilang macOS tidak bisa memverifikasi pengembang. Tombol «Buka» ada di situ — hanya muncul kalau Anda klik kanan.',
      },
      {
        t: 'Masih diblokir? Izinkan sekali',
        d:
          'Pengaturan Sistem → «Privasi & Keamanan» → gulir ke paling bawah → «Tetap Buka», lalu konfirmasi kotak yang sama sekali lagi.',
      },
      { t: 'Selesai', d: 'AiBOX terbuka. macOS tidak akan bertanya lagi untuk app ini.' },
    ],
    shaH: 'Cara memastikan berkasnya asli',
    shaBody:
      'Setiap berkas rilis punya checksum SHA-256 yang ditulis di halaman unduhan dan di halaman GitHub Releases. Bandingkan dengan berkas yang Anda unduh — kalau berbeda, jangan dijalankan.',
    shaCta: 'Buka halaman unduhan',
    noteH: 'Kenapa ini terjadi?',
    noteBody:
      'Versi macOS ditandatangani secara ad-hoc — cukup untuk berjalan, tapi bukan dengan Apple Developer ID. Notarisasi lewat Apple berbiaya 99 dolar per tahun dan belum kami bayar, jadi macOS tidak bisa memeriksa siapa pembuatnya. Mungkin nanti kami notarisasi, dan kotak ini akan hilang. Sampai saat itu, checksum di atas adalah buktinya.',
    safetyH: 'Satu aturan, selalu',
    safetyBody:
      'Jangan pernah mengirim kunci API Anda ke siapa pun. AiBOX memintanya hanya untuk ditulis ke berkas pengaturan app di komputer Anda sendiri.',
    back: 'Kembali ke beranda',
  },
};
export default part;
