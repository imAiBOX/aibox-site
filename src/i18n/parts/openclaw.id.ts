// 内容页片段：openclaw · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'Panduan aplikasi',
      lede: 'OpenClaw menghubungkan model besar ke obrolan Anda: Telegram, WhatsApp, dan lainnya. AiBOX memasangnya dan mengisi kunci Anda.',
      cta: 'Unduh AiBOX',
      jumpReq: 'Kebutuhan sistem',
      jumpConfig: 'Mengatur kunci',
      back: 'Kembali ke katalog',
      alt: 'Logo lobster OpenClaw',
    },
    requirements: {
      heading: 'Kebutuhan sistem',
      nodeH: 'Node.js (mesin tempat OpenClaw berjalan)',
      rec: 'Disarankan',
      ok: 'Didukung',
      bad: 'Tidak didukung OpenClaw',
      nodeNote: 'Node Anda terlalu lama? AiBOX memasang versi baru yang didukung di sampingnya dan tidak mengubah Node yang sudah Anda punya.',
      osH: 'Sistem',
      placeholder: 'segera · katalog aplikasi tidak tersedia',
    },
    install: {
      heading: 'Pasang dalam tiga langkah',
      steps: [
        {
          t: 'Pasang AiBOX',
          d: 'Satu berkas portabel untuk Windows dan macOS. Klik dua kali dan langsung jalan — tanpa pemasang, tanpa hak administrator.',
          cta: 'Ke halaman unduh',
        },
        { t: 'Pilih OpenClaw', d: 'AiBOX memeriksa apa yang sudah ada di komputer Anda, lalu memasang yang kurang — berurutan, otomatis.', cta: '' },
        { t: 'Ikuti panduannya', d: 'Panduan mengisi kunci API Anda, menulis berkas pengaturan, dan mengirim pesan uji sungguhan. Anda hanya perlu klik.', cta: '' },
      ],
      done: 'Terpasang artinya sudah bisa dipakai.',
    },
    config: {
      heading: 'Mengatur kunci API — {count} cara',
      lede: 'Kunci API (kata sandi panjang yang menunjukkan permintaan itu benar-benar dari Anda) membuat OpenClaw bisa bicara dengan penyedia model. Pilih cara yang cocok untuk Anda.',
      autoNote: 'Kalau dipasang lewat AiBOX, langkah ini selesai sendiri. Halaman ini untuk Anda yang ingin mengerjakannya manual.',
      safetyH: 'Tiga aturan untuk kunci Anda',
      safety: [
        'Jangan kirim ke siapa pun — layanan bantuan pun tidak perlu kunci Anda.',
        'Tutupi di tangkapan layar dan di obrolan.',
        'Kalau bocor, cabut di dasbor penyedia lalu buat yang baru.',
      ],
      writeH: 'Di mana kunci ditulis',
      writeNote: 'Di berkas pengaturan milik OpenClaw sendiri, di dalam folder pengguna Anda. AiBOX membuat cadangan sebelum menulis dan membiarkan pengaturan lain Anda tetap ada.',
      getKeyH: 'Cara mendapatkan kunci',
      sharedWith: 'Kunci yang sama bisa dipakai untuk {count} aplikasi lain di sini.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Disarankan',
          rebate: 'Keterbukaan afiliasi: kalau Anda mendaftar lewat tautan kami, kami bisa mendapat komisi — jumlah yang Anda bayar tidak berubah.',
          why: 'Satu kunci untuk semua model, dan kartu yuan diterima. Pilihan bawaan untuk pemula.',
          steps: ['Buka openrouter.ai/keys lalu masuk.', 'Isi saldo sedikit — kartu yuan diterima.', 'Klik “Create Key” lalu salin teks yang muncul.'],
          keyHint: 'Diawali sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'API resmi Claude — jalur langsung dari pembuatnya.',
          steps: ['Buka console.anthropic.com lalu daftar atau masuk.', 'Tambahkan kredit di Pengaturan → Billing.', 'Buka Pengaturan → Keys lalu klik “Create Key”.'],
          keyHint: 'Diawali sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'API resmi OpenAI untuk model GPT.',
          steps: ['Buka platform.openai.com lalu daftar atau masuk.', 'Tambahkan kredit — perlu kartu pembayaran.', 'Buka API keys lalu klik “Create new secret key”.'],
          keyHint: 'Diawali sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Cukup akun Google, dan ada kuota gratis untuk mencoba.',
          steps: ['Buka aistudio.google.com lalu masuk dengan akun Google Anda.', 'Klik “Create API key”.', 'Salin teks yang muncul.'],
          keyHint: 'Diawali AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Langganan Claude',
          tag: '',
          rebate: '',
          why: 'Sudah membayar Claude? Pakai langganan Anda — tidak ada kunci yang perlu disalin, Anda cukup masuk.',
          steps: ['Pilih opsi masuk Claude di panduan.', 'Masuk dengan akun Claude Anda lalu izinkan akses.', 'Selesai — kuota langganan Anda dipakai, tidak ada yang perlu dibeli lagi.'],
          keyHint: 'Tanpa kunci — Anda masuk saja',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Ollama lokal',
          tag: '',
          rebate: '',
          why: 'Berjalan sepenuhnya luring dan gratis di komputer Anda. Perlu memori 8GB atau lebih, dan mengunduh modelnya agak lama.',
          steps: ['Pasang Ollama dari ollama.com/download.', 'Unduh model kecil (panduan menyarankan satu).', 'Arahkan OpenClaw ke alamat lokal http://127.0.0.1:11434.'],
          keyHint: 'Tidak perlu kunci',
          note: 'Cara ini belum didukung AiBOX — untuk sekarang atur sendiri secara manual.',
        },
      ],
      tokensHubsPath: {
        tag: 'Disarankan',
        why: 'Satu kunci untuk 49 model — Claude, GPT, Gemini, dan lainnya. Layanan perantara yang cocok dengan format OpenAI dan Anthropic, berbasis kredit, diisi lewat USDT, WeChat, atau Alipay.',
        steps: [
          'Daftar atau masuk di tokenshubs.com/login.',
          'Isi saldo di halaman Recharge — USDT (TRC20), WeChat, dan Alipay diterima.',
          'Buka halaman API keys, klik “New key”, lalu salin teks yang diawali sk-TH-.',
        ],
        keyHint: 'Diawali sk-TH-…',
      },
    },
    faq: {
      heading: 'Tanya jawab',
      items: [
        {
          q: 'Apakah saya harus mengetik perintah?',
          a: 'Tidak. AiBOX semuanya tombol dan klik: pilih OpenClaw, ikuti petunjuknya, tempel kunci Anda saat diminta. Anda tidak pernah membuka terminal.',
        },
        {
          q: 'Apakah OpenClaw gratis?',
          a: 'OpenClaw sendiri gratis dan terbuka — Anda juga bisa memasangnya sendiri. Memasangnya lewat AiBOX tetap perlu kode aktivasi AiBOX, karena kode itulah yang membuka pemasangnya.',
        },
        {
          q: 'Di mana kunci API saya disimpan?',
          a: 'Di berkas pengaturan OpenClaw sendiri, di komputer Anda (~/.config/openclaw/openclaw.json5). Kunci itu tidak pernah lewat kami — kami tidak menjalankan server yang bisa melihatnya.',
        },
        {
          q: 'Node.js saya terlalu lama — apakah AiBOX mengubah sistem saya?',
          a: 'AiBOX memasang versi Node baru yang didukung di samping versi Anda. Node yang sudah Anda punya tidak diubah.',
        },
        {
          q: 'Apakah jalan di macOS?',
          a: 'OpenClaw jalan di Windows dan macOS, begitu juga AiBOX. Pilih sistem Anda di halaman unduh — berkas macOS perlu macOS 12 atau lebih baru.',
          link: { href: '/download/', label: 'Ke halaman unduh' },
        },
        {
          q: 'Windows bilang “penerbit tidak dikenal” — apa itu masalah?',
          a: 'Itu SmartScreen menjalankan tugasnya untuk aplikasi tanpa tanda tangan: Windows memang belum pernah melihat berkas ini. Empat klik dan Anda lanjut.',
          link: { href: '/guides/smartscreen/', label: 'Buka panduan SmartScreen' },
        },
      ],
    },
    changelog: {
      heading: 'Versi dan pembaruan',
      versionH: 'Versi sekarang',
      updatedH: 'Data katalog diperbarui',
      upstreamH: 'Proyek asal',
      dailyNote: 'Versi dan checksum diperiksa ulang otomatis setiap 6 jam — begitu proyek asal merilis hal baru, halaman ini ikut diperbarui.',
      releases: 'Rilis proyek asal',
      unknown: 'tidak tersedia',
    },
    feedback: {
      heading: 'Ada yang tidak beres?',
      body: 'Langkah yang rusak, pesan galat, salah ketik — buka halaman masukan atau kirim email, dan akan dibaca manusia.',
      cta: 'Buka halaman masukan',
    },
  },
};
export default part;
