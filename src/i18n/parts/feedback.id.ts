// 内容页片段：feedback · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Masukan',
    lede: 'Menemukan bug, atau ada yang gagal dipasang? Pilih jalur tercepat di bawah ini.',
    channels: [
      {
        h: 'Masalah installer',
        p:
          'Aplikasi tertutup sendiri, pesan galat yang keliru, atau aplikasi yang tidak mau dipasang: pakai laporan sekali klik di layar galat (Anda melihat persis apa yang akan dikirim, data rahasia sudah dihapus), atau kirim email ke hi@aibox.im berisi apa yang sedang Anda lakukan dan apa yang Anda lihat.',
        cta: 'Kirim email ke hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Situs web ini',
        p: 'Tautan rusak, panduan keliru, salah ketik: kirim email ke hi@aibox.im dan sebutkan halaman mana.',
        cta: 'Kirim email ke hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Email',
        p:
          'Hal lainnya — pertanyaan, kerja sama, pers — kirim ke kotak masuk kami, dan dibaca oleh manusia.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Tips: biarkan AiBOX yang mengirim',
    diag:
      'Saat AiBOX menampilkan galat, layar itu sekarang punya tombol “kirim laporan”. Anda melihat isi persisnya sebelum apa pun keluar dari komputer Anda, data rahasia sudah dihapus, dan tidak ada yang terkirim sendiri. Mengekspor berkas diagnostik lalu melampirkannya sendiri juga tetap bisa.',
  },
};
export default part;
