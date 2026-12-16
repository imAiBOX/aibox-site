// 内容页片段：netcheck · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Pemeriksaan jaringan sendiri',
    lede:
      'Unduhan lambat, atau pemasangan berhenti dengan galat jaringan? Dua menit memeriksa biasanya cukup.',
    stepsH: 'Dari atas ke bawah',
    steps: [
      {
        t: 'Internetnya jalan?',
        d:
          'Buka situs apa saja di browser. Kalau tidak ada yang terbuka, beresi itu dulu — daftar ini tidak bisa menolong kalau koneksinya mati.',
      },
      {
        t: 'Alamat unduhan bisa dibuka?',
        d:
          'AiBOX sendiri disajikan dari aibox.im; paket aplikasi berasal dari sumber yang tercantum di katalog, banyak di antaranya di GitHub. Kalau aibox.im atau github.com tidak mau terbuka, unduhan tidak akan lolos.',
      },
      {
        t: 'Coba jaringan lain',
        d:
          'Pindah ke hotspot ponsel selama satu menit. Kalau di situ jalan, masalahnya ada di jaringan biasa Anda (atau pengaturan proxy/VPN-nya).',
      },
      {
        t: 'Biarkan AiBOX berganti sumber',
        d:
          'AiBOX mencoba beberapa server unduhan secara bergantian dan memberi tahu saat berganti. Kalau satu sumber gagal, ia pindah sendiri ke berikutnya — biarkan sampai selesai.',
      },
      {
        t: 'Masih macet? Ekspor diagnostik',
        d:
          'AiBOX bisa menulis laporan yang sudah dibersihkan dari data rahasia tentang apa yang terjadi di komputer Anda. Kirim bersama laporan sekali klik di dalam aplikasi atau ke hi@aibox.im — kami lihat angka sebenarnya, bukan menebak.',
      },
    ],
    faqLinkH: 'Pertanyaan lain',
    faqLink: 'Tanya jawab membahas kunci, penghapusan pemasangan, dan SmartScreen.',
    faqCta: 'Buka tanya jawab',
    feedbackCta: 'Laporkan masalah',
    back: 'Kembali ke beranda',
  },
};
export default part;
