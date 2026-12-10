// 内容页片段：privacy · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Privasi',
    lede: 'Singkatnya: penghitung anonim untuk tampilan, unduhan, dan pemasangan, ditambah catatan pemakaian anonim yang bisa Anda matikan. Tanpa cookie, tanpa data yang mengenali Anda, dan kami tidak pernah menyentuh berkas Anda.',
    blocks: [
      {
        h: 'Situs ini',
        p: 'Halaman dikirim oleh Cloudflare. Kami tidak memasang cookie pelacak atau penanda pengunjung yang menetap. Penghitung tampilan dan klik tombol unduh bersifat anonim (lihat di bawah). Tombol unduh membuka GitHub, yang mengirim berkas itu menurut kebijakan privasinya sendiri; salinan opsional «dihosting di sini» di halaman unduh dikirim Cloudflare Pages langsung dari aibox.im, jadi kedua jalur tidak melewati pengalihan yang bisa mencatat Anda. Cloudflare dapat memproses log permintaan standar untuk operasi dan keamanannya.',
      },
      {
        h: 'Penghitung anonim (tampilan, unduhan, pemasangan)',
        p: 'Halaman app menampilkan penghitung tampilan dan unduhan, dan app AiBOX di komputer mengirim laporan pemasangan setelah pemasangan berhasil. Penghitungannya anonim: setiap peristiwa hanya menyimpan id app dan jenisnya («tampilan», «unduhan», atau «pemasangan») — tanpa alamat IP, tanpa peramban, tanpa cookie, tanpa waktu, tanpa penanda perangkat atau orang. Peristiwa digabung jadi jumlah bulat per app di memori dan disimpan paling sering sekali setiap 100 peristiwa atau 5 menit (dengan batas tulis harian); yang kami simpan hanya jumlahnya, bukan peristiwa satu per satu, dan hanya selama penghitungnya ditampilkan. Pengumuman dan iklan di layar utama memakai cara hitung yang sama: kami hanya menyimpan berapa kali sebuah konten ditampilkan dan diklik — bukan siapa yang melihatnya.',
      },
      {
        h: 'Catatan pemakaian anonim',
        p: 'App AiBOX di komputer mengirim catatan pemakaian anonim yang singkat. Yang kami kumpulkan: versi app, sistem operasi dan versinya, jenis prosesor, model perangkat, nama prosesor dan kartu grafis, versi pengandar grafis, jumlah inti prosesor, ukuran memori dan disk, ruang disk kosong, resolusi layar, bahasa antarmuka, app yang dipasang lewat AiBOX, jenis peristiwa (pemasangan, mulai, sinyal harian, penghapusan), dan id pemasangan acak yang dibuat di komputer Anda. Yang tidak pernah kami kumpulkan: nomor seri, nama komputer atau host, nama pengguna atau akun, nama atau isi berkas, tangkapan layar, ketukan tombol, sidik jari peramban, dan alamat IP — alamat IP tidak pernah disimpan. Soal wilayah, kami menyimpan satu hal: negara tempat perangkat Anda berada, yaitu kode negara dua huruf yang Cloudflare berikan saat permintaan — hanya kode itu dan jumlahnya, tanpa alamat IP dan tanpa lokasi tingkat kota atau jalan. Catatan hanya terhubung lewat id acak itu, yang bisa Anda buat ulang di Pengaturan; begitu dibuat ulang, kaitannya dengan semua yang dilaporkan sebelumnya langsung terputus.',
      },
      {
        h: 'Mematikan catatan',
        p: 'Pengaturan → Privasi → Statistik pemakaian anonim. Kalau dimatikan, pengiriman langsung berhenti — app tetap jalan seperti biasa dan tidak ada yang disimpan untuk dikirim nanti. Jumlah yang sudah masuk hanyalah angka, tidak bisa dilacak ke orang, jadi tetap tinggal di dalam kumpulan.',
      },
      {
        h: 'Kunci API Anda',
        a: '',
        p: 'Kunci Anda hanya ditulis ke berkas pengaturan app tujuan di komputer Anda sendiri. Kunci itu tidak pernah sampai ke kami — kami tidak menjalankan layanan yang bisa menerimanya, dan kami juga tidak menginginkannya.',
      },
      {
        h: 'Halaman unduh',
        p: 'Versi dan checksum di halaman unduh diambil secara anonim dari API publik GitHub, dengan simpanan lokal 5 menit. GitHub melihat permintaan API publik yang biasa; kami tidak melihat apa pun.',
      },
      {
        h: 'Log dan diagnostik',
        p: 'Log aplikasi tetap di komputer Anda. Saat mengekspor diagnostik, Andalah yang memutuskan mengirim berkas itu; rahasia di dalamnya dihapus sebelum berkas ditulis.',
      },
      {
        h: 'Batas yang jujur',
        p: 'Cloudflare menyimpan log server standar (alamat IP, halaman yang diminta) untuk operasi dan keamanannya sendiri. Kami tidak memakainya untuk menyusun profil dan tidak membagikannya ke pengiklan. Kalau itu berubah, halaman ini akan mengatakannya lebih dulu.',
      },
    ],
    contactH: 'Pertanyaan tentang halaman ini',
    contact: 'Kirim surel ke hi@aibox.im — kami menjawab dengan kata sederhana.',
  },
};

export default part;
