// 内容页片段：smartscreen · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Peringatan SmartScreen Windows: apa yang harus dilakukan',
    lede:
      'Peringatan ini muncul saat pertama kali menjalankan berkas yang diunduh. Ini bukan peringatan virus tentang AiBOX. Empat klik saja.',
    intro: 'Kapan munculnya?',
    introBody:
      'Hanya saat pertama kali Anda menjalankan berkas hasil unduhan dari internet. Windows belum pernah melihat berkas ini, jadi ia meminta Anda memastikan sekali lagi.',
    stepsH: 'Empat langkah',
    steps: [
      {
        t: 'Klik «Info selengkapnya»',
        d:
          'Layar biru «Windows melindungi PC Anda» menyembunyikan tombolnya. «Info selengkapnya» akan menampilkannya.',
      },
      {
        t: 'Klik «Tetap jalankan»',
        d:
          'Tombolnya ada di bagian bawah kotak, di sebelah «Jangan jalankan». Yang kita mau «Tetap jalankan».',
      },
      { t: 'Konfirmasi kalau diminta', d: 'Kotak Kontrol Akun Pengguna mungkin muncul. Pilih «Ya».' },
      { t: 'Selesai', d: 'AiBOX terbuka. Untuk berkas ini, kotak itu tidak akan muncul lagi.' },
    ],
    shaH: 'Cara memastikan berkasnya asli',
    shaBody:
      'Setiap berkas rilis punya checksum SHA-256 yang ditulis di halaman unduhan dan di halaman GitHub Releases. Bandingkan dengan berkas yang Anda unduh — kalau berbeda, jangan dijalankan. AiBOX juga memeriksa setiap unduhan secara otomatis sebelum memasang.',
    shaCta: 'Buka halaman unduhan',
    noteH: 'Kenapa peringatan ini ada?',
    noteBody:
      'Saat ini AiBOX adalah app portabel tanpa tanda tangan: sertifikat penandatanganan kode butuh biaya, dan kami lebih suka uangnya dipakai untuk alatnya sendiri. Kalau sudah cukup banyak yang memakai, kami beli sertifikat dan kotak ini akan hilang. Sampai saat itu, checksum di atas adalah buktinya.',
    safetyH: 'Satu aturan, selalu',
    safetyBody:
      'Jangan pernah mengirim kunci API Anda ke siapa pun. AiBOX memintanya hanya untuk ditulis ke berkas pengaturan app di komputer Anda sendiri.',
    back: 'Kembali ke beranda',
  },
};
export default part;
