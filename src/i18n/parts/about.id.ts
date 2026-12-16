// 内容页片段：about · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'Tentang AiBOX',
    lede: 'AiBOX (nama Mandarin: 智能盒子) memasang alat AI untuk komputer bagi orang yang cuma ingin semuanya langsung jalan.',
    blocks: [
      {
        h: 'Apa ini',
        p: 'Program portabel kecil untuk Windows dan macOS. Anda memilih app dari katalog, AiBOX memeriksa komputer Anda, memasang yang kurang sesuai urutan, mengisi kunci API Anda, lalu membuktikan app itu benar-benar menjawab. Kalau ada yang menghalangi, AiBOX menyingkirkannya — dengan kata sederhana, satu langkah sekali.',
      },
      {
        h: 'Yang bisa dilakukannya sekarang',
        p: 'Memasang 40+ aplikasi AI desktop dari katalog yang unduhan dan checksum-nya diperiksa di setiap rilis. Satu kode aktivasi per komputer — tanpa akun, tanpa langganan, tidak ada yang perlu diperpanjang. Pusat pesan untuk pengumuman dan catatan dukungan. Pemindahan berkas dari ponsel ke PC lewat Wi-Fi Anda sendiri. Laporan masalah sekali klik. Kanal pembaruan sendiri, supaya Anda tidak tertahan di versi lama hanya karena sumber unduhan lambat.',
      },
      {
        h: 'Apa yang bukan',
        p: 'AiBOX bukan toko, bukan layanan awan, dan bukan aplikasi obrolan. Ini kotak alat: alat Anda dipasang dan dibuat jalan, lalu AiBOX menyingkir.',
      },
      {
        h: 'Berdiri sendiri',
        p: 'AiBOX adalah proyek komunitas yang berdiri sendiri dan tidak berafiliasi dengan app resmi di katalog. Nama dan mereknya milik pemilik masing-masing. Kami hanya memasangnya.',
      },
      {
        h: 'Kode sumbernya publik',
        p: 'Program pemasang, situs ini, dan data katalog ada di repositori GitHub publik organisasi imAiBOX. Baca kodenya, periksa checksum-nya, kirim pull request.',
      },
    ],
    contactH: 'Kontak',
    contact: 'Pertanyaan, kerja sama, atau pers: hi@aibox.im. Untuk laporan bug, paling cepat lewat Issue GitHub.',
    github: 'Organisasi GitHub',
  },
};

export default part;
