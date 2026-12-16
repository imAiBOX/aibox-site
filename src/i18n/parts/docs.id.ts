// 内容页片段：docs · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'Cara memakai AiBOX',
    description:
      'Aktifkan sekali, pilih aplikasi, biarkan AiBOX mengunduh dan memeriksanya, lalu mulai pakai. Panduan tiap aplikasi ada di sini.',
    stepsTitle: 'Empat langkah',
    step1:
      'Buka AiBOX dan tempel kode aktivasi Anda. Satu kode membuka satu komputer — mintalah lewat halaman masukan.',
    step2: 'Pilih aplikasi yang Anda inginkan dari katalog.',
    step3:
      'Klik Mulai pasang. AiBOX mengunduh berkasnya, memeriksa bahwa isinya benar-benar sesuai, dan memasang yang kurang dalam urutan yang benar.',
    step4:
      'Buka aplikasi yang sudah terpasang dan ikuti panduan pengaturannya sendiri — kuncinya sudah ditulis di tempat yang seharusnya.',
    appsTitle: 'Panduan app',
    appsDesc: 'Setiap app punya halaman sendiri dengan tutorial langkah demi langkah.',
    guidesTitle: 'Tanya jawab',
    guideGatekeeper: 'macOS bilang «tidak bisa dibuka» — apa yang harus dilakukan',
    guideSmartscreen: 'Windows bilang «penerbit tidak dikenal» — apa yang harus dilakukan',
    guideNetwork: 'Unduhan lambat atau gagal — periksa koneksi Anda',
    downloadCta: 'Unduh AiBOX',
    catalogCta: 'Lihat semua app',
    feedbackCta: 'Laporkan masalah',
  },
};

export default part;
