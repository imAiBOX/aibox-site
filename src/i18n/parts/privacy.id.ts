// 内容页片段：privacy · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Privasi',
    lede: 'Tanpa akun, tanpa cookie pelacak, tanpa profil tentang Anda — dan kunci API Anda tidak pernah keluar dari komputer Anda.',
    blocks: [
      {
        h: 'Situs ini',
        p: 'Halaman disajikan oleh Cloudflare. Kami tidak memasang cookie pelacak atau pengenal pengunjung yang menetap. Tombol unduh langsung menunjuk ke berkas yang disajikan dari aibox.im oleh Cloudflare Pages — tanpa pengalihan lewat pihak ketiga yang bisa mencatat Anda. Cloudflare dapat memproses log permintaan standar untuk operasional dan keamanan.',
      },
      {
        h: 'Kunci API Anda',
        a: '',
        p: 'Kunci Anda hanya ditulis ke berkas konfigurasi aplikasi tujuan di komputer Anda sendiri. Kunci itu tidak pernah sampai ke kami — kami tidak menjalankan layanan yang bisa menerimanya, dan kami juga tidak menginginkannya.',
      },
      {
        h: 'Halaman unduh',
        p: 'Nomor versi dan checksum di halaman unduh berasal dari cuplikan rilis saat build, diperiksa ulang oleh CI kami sebelum setiap deploy — browser Anda tidak membuat permintaan ke GitHub untuk itu. Halaman aplikasi mungkin memeriksa ulang versi yang lebih baru dari aibox-registry publik lewat perantara kecil milik kami, yang menyimpan jawabannya di cache selama beberapa menit dan tidak mencatat siapa yang bertanya.',
      },
      {
        h: 'Log dan diagnostik',
        p: 'Log aplikasi tetap di mesin Anda. Saat AiBOX menampilkan galat, tombol “kirim laporan” mengirim laporan yang Anda sendiri pilih untuk dikirim; mengekspor diagnostik juga sama — informasi rahasia dihapus sebelum apa pun ditulis atau dikirim. Tidak ada yang terkirim sendiri.',
      },
      {
        h: 'Batas yang jujur',
        p: 'Cloudflare menyimpan log server standar (alamat IP, halaman yang diminta) untuk operasional dan keamanannya sendiri. Kami tidak memakainya untuk menyusun profil dan tidak membagikannya ke pengiklan. Bila itu berubah, halaman ini akan menyebutkannya lebih dahulu.',
      },
    ],
    contactH: 'Pertanyaan tentang halaman ini',
    contact: 'Kirim surel ke hi@aibox.im — kami menjawab dengan bahasa sehari-hari.',
  },
};

export default part;
