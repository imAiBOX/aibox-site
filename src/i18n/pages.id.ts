// 内容页译文（download / faq / apps / landing / chrome）——Bahasa Indonesia
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.id.ts';
import part1 from './parts/privacy.id.ts';
import part2 from './parts/docs.id.ts';
import part3 from './parts/feedback.id.ts';
import part4 from './parts/smartscreen.id.ts';
import part5 from './parts/gatekeeper.id.ts';
import part6 from './parts/netcheck.id.ts';
import part7 from './parts/openclaw.id.ts';
import part9 from './parts/giveaway.id.ts';
import part8 from './parts/collections.id.ts';

const dict: PagesPartial = {
  download: {
    title: 'Unduh AiBOX',
    lede: 'Satu berkas. Klik dua kali dan langsung jalan — tidak perlu memasang, tanpa hak admin, dan tidak mengubah sistem Anda. Saat pertama dipakai, AiBOX meminta satu kode aktivasi: satu kode membuka satu komputer, dan Anda bisa memintanya lewat halaman masukan.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64-bit · portabel',
      cta: 'Unduh untuk Windows',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · portabel',
      cta: 'Unduh untuk macOS',
      help: 'macOS tidak mau membuka aplikasinya? Baca panduan Gatekeeper',
    },
    release: {
      heading: 'Versi ini',
      version: 'Versi',
      file: 'Berkas',
      size: 'Ukuran',
      sha: 'SHA-256',
      published: 'Diterbitkan',
      copy: 'Salin',
      copied: 'Tersalin',
      checking: 'Mengambil versi terbaru…',
      live: 'langsung · GitHub API',
      cached: 'cache · 5 menit',
      snapshot: 'cuplikan saat build',
      unavailable: 'Detail versi sedang tidak tersedia — tombol di atas tetap berfungsi.',
      allReleases: 'Semua versi di GitHub',
      shaNote: 'Bandingkan dengan berkas yang Anda unduh. Keduanya harus sama persis — kalau tidak, jangan jalankan berkasnya.',
    },
    gatekeeper: {
      heading: 'macOS tidak mau membuka aplikasi?',
      body: 'Ini Gatekeeper memeriksa aplikasi yang belum dinotarisasi Apple. Beberapa klik saja, tanpa terminal.',
      cta: 'Lihat langkah-langkahnya',
    },
    smartscreen: {
      heading: 'Windows bilang “penerbit tidak dikenal”?',
      body: 'Saat pertama kali menjalankan berkas unduhan, Windows minta Anda memastikannya sekali lagi. Itu bukan peringatan virus tentang AiBOX. Empat klik, selesai.',
      cta: 'Lihat panduan langkah demi langkah',
    },
    integrity: {
      heading: 'Cara memastikan berkasnya asli',
      body: 'Setiap berkas rilis punya checksum SHA-256 publik, tertera di atas. AiBOX juga memeriksa setiap unduhan terhadap manifes di dalam aplikasi sebelum memasangnya.',
    },
    sources: {
      heading: 'Tiga tempat untuk mengunduh',
      lede: 'Ketiganya menyajikan berkas yang sama dengan SHA-256 yang sama. Mulai dari GitHub; kalau lambat atau diblokir, pilih salah satu dari dua lainnya.',
      default: 'Default',
      github: 'GitHub',
      githubNote: 'Default. Langsung dari halaman GitHub Releases publik kami.',
      zenodo: 'Zenodo',
      zenodoNote: 'Arsip sains terbuka yang menyimpan salinan permanen dengan DOI.',
      official: 'aibox.im',
      officialNote: 'Server kami sendiri — salinan cadangan yang di-host di situs ini.',
    },
  },

  faq: {
    title: 'Tanya jawab',
    lede: 'Jawaban lugas untuk pertanyaan yang memang sering muncul.',
    items: [
      {
        q: 'Apakah saya harus mengetik perintah?',
        a: 'Tidak. Semuanya tombol dan klik: pilih aplikasi, ikuti petunjuknya, tempel API key saat diminta. Anda tidak perlu membuka terminal.',
      },
      {
        q: 'Aman? Apakah API key saya bisa dicuri?',
        a: 'Kunci Anda ditulis langsung ke berkas konfigurasi milik aplikasi itu di komputer Anda sendiri, lalu aplikasinya yang bicara langsung ke penyedia Anda. AiBOX tidak pernah mengunggahnya dan tidak ada server AiBOX yang membutuhkannya — kami tidak bisa membacanya meski ingin. Unduhannya sendiri dapat diverifikasi: setiap rilis menerbitkan checksum SHA-256-nya, dan AiBOX memeriksanya sebelum memasang apa pun.',
      },
      {
        q: 'Perlu hak admin?',
        a: 'Tidak. AiBOX portabel: tanpa penginstal, tanpa mengubah registry, tanpa permintaan izin admin. Ia hanya menulis ke folder datanya sendiri dan ke aplikasi yang ia pasang.',
      },
      {
        q: 'Bagaimana cara menghapusnya?',
        a: 'Hapus berkas AiBOX — hanya itu proses hapusnya. Catatannya disimpan di folder data kecil yang juga bisa Anda hapus. Untuk menghapus aplikasi yang sudah Anda pasang, lakukan di dalam masing-masing aplikasi.',
        link: { href: '/feedback/', label: 'Ada yang rusak? Kabari kami' },
      },
      {
        q: 'Di mana API key saya disimpan?',
        a: 'Di berkas konfigurasi aplikasi tujuan, di dalam folder pengguna Anda sendiri. Anda bisa membuka, mengubah, atau menghapusnya kapan saja. AiBOX tidak pernah mengunggahnya ke mana pun.',
      },
      {
        q: 'Unduhan lambat, atau pemasangan berhenti karena galat jaringan',
        a: 'Biasanya masalah keterjangkauan jaringan. Ada pemeriksaan mandiri yang singkat — cukup dua menit dan sebagian besar kasus beres.',
        link: { href: '/guides/network-selfcheck/', label: 'Buka pemeriksaan jaringan' },
      },
      {
        q: 'Windows memperingatkan “penerbit tidak dikenal” — apakah itu buruk?',
        a: 'Itu SmartScreen menjalankan tugasnya untuk aplikasi tanpa tanda tangan: Windows memang belum pernah melihat berkas ini. Empat klik untuk melewatinya, dan checksum di atas membuktikan berkas itu milik kami.',
        link: { href: '/guides/smartscreen/', label: 'Buka panduan SmartScreen' },
      },
      {
        q: 'macOS bilang “tidak dapat memverifikasi pengembang” — masih bisa dibuka?',
        a: 'Bisa. Itu Gatekeeper memeriksa aplikasi yang belum dinotarisasi Apple. Klik kanan di Applications, pilih Open, konfirmasi, dan kalau masih diblokir, izinkan sekali di Privasi & Keamanan. Setelah itu tidak ditanya lagi.',
        link: { href: '/guides/gatekeeper/', label: 'Buka panduan Gatekeeper' },
      },
      {
        q: 'Apakah jalan di macOS?',
        a: 'Jalan. Ada juga versi macOS — macOS 12 atau lebih baru, berjalan di Intel maupun Apple Silicon, dan berkasnya tetap portabel: unduh, seret ke Applications, selesai.',
        link: { href: '/download/', label: 'Ke halaman unduhan' },
      },
      {
        q: 'Berapa biayanya?',
        a: 'Unduhannya gratis, tetapi untuk membukanya di satu komputer perlu satu kode aktivasi (satu kode untuk satu perangkat — minta lewat halaman masukan). Tanpa langganan dan tidak ada yang perlu diperpanjang: Anda hanya membayar penyedia model di balik API key Anda sendiri, dan nol jika memakai Ollama lokal.',
      },
      {
        q: 'Bisakah kode yang sama dipakai di komputer kedua?',
        a: 'Satu kode membuka satu komputer. Kalau Anda pindah ke PC baru, tulis ke kami lewat halaman masukan dan kode itu kami pindahkan — Anda tidak perlu membeli kode kedua untuk diri sendiri.',
        link: { href: '/feedback/', label: 'Minta dipindahkan' },
      },
      {
        q: 'Bagaimana cara memindahkan berkas dari ponsel ke PC?',
        a: 'Buka Pengaturan → Ponsel di dalam AiBOX (0.1.69 dan versi setelahnya), lalu muncul kode QR. Pindai dengan kamera ponsel, buka cryptokey.im di peramban ponsel, dan keduanya tersambung lewat Wi-Fi Anda sendiri — berkasnya langsung berpindah dari ponsel ke PC dan tidak pernah diunggah ke kami.',
      },
      {
        q: 'Ada yang tidak beres — sekarang bagaimana?',
        a: 'Saat AiBOX menampilkan galat, tekan “kirim laporan” di layar itu: Anda melihat dulu apa yang akan dikirim, dan data rahasianya sudah dihapus. Anda juga bisa mengekspor berkas diagnostik lalu mengirimkannya lewat email ke kami. Ada manusia yang membacanya.',
        link: { href: '/feedback/', label: 'Cara melaporkan masalah' },
      },
    ],
  },

  apps: {
    title: 'Katalog aplikasi',
    lede: 'Semua yang bisa dipasang AiBOX untuk Anda — kesulitan, platform, dan status dalam satu pandangan.',
    sourceLive: 'langsung · dari registry',
    sourceFallback: 'sementara · registry tidak terjangkau',
    sourceNote: 'Datanya berasal dari registry publik di GitHub (aibox-registry) dan diperiksa ulang setiap hari.',
    empty: 'Belum ada aplikasi yang terbit — registry masih diisi.',
    viewGuide: 'Lihat panduan',
    categories: {
      coding: 'Asisten koding',
      chat: 'Klien obrolan',
      'local-llm': 'Model lokal',
      'local-server': 'Server lokal',
      audio: 'Audio',
      video: 'Video',
      'image-tool': 'Alat gambar',
      notes: 'Catatan rapat',
      translate: 'Terjemahan',
      knowledge: 'Pengetahuan & catatan',
      media: 'Media & kreatif',
      agent: 'Agen & gateway',
      devtool: 'Alat dev',
      automation: 'Otomatisasi',
      productivity: 'Produktivitas',
      utility: 'Utilitas',
      other: 'Lainnya',
    },
    searchPlaceholder: 'Cari aplikasi — nama atau kategori…',
    noMatches: 'Tidak ada yang cocok — coba kata lain, atau hapus pencarian.',
    clear: 'Hapus',
    ctaH: 'Mau dipasangkan satu?',
    cta: 'Unduh AiBOX',
  },

  landing: {
    hero: {
      eyebrow: 'Panduan aplikasi',
      cta: 'Unduh AiBOX',
      jumpReq: 'Kebutuhan sistem',
      jumpGuide: 'Panduan pemasangan',
      back: 'Kembali ke katalog',
      iconNote: 'ikon dari registry',
    },
    requirements: {
      heading: 'Kebutuhan sistem',
      nodeH: 'Versi Node.js',
      bundledH: 'Tanpa runtime tambahan',
      bundled: 'Aplikasi ini sudah membawa semua yang dibutuhkan — tidak perlu memasang Node.js, Python, atau runtime lain.',
      rec: 'Disarankan',
      ok: 'Didukung',
      bad: 'Tidak didukung',
      nodeNote: 'Punya Anda belum ada atau terlalu lama? AiBOX memasang Node.js yang didukung di sampingnya dan membiarkan versi Anda apa adanya.',
      osH: 'Platform',
      dataH: 'Konfigurasi & data',
      configH: 'Berkas konfigurasi',
      dataNote: 'Semuanya tetap di komputer Anda — tidak ada yang diunggah. Untuk menghapus, hapus folder-folder ini.',
      updatedH: 'Data registry diperbarui',
      placeholder: 'sementara · registry tidak terjangkau',
    },
    install: {
      heading: 'Pasang dalam tiga langkah',
      steps: [
        {
          t: 'Pasang AiBOX',
          d: 'Satu berkas portabel untuk Windows dan macOS. Klik dua kali dan langsung jalan — tanpa penginstal, tanpa hak admin. Saat pertama dipakai, AiBOX meminta satu kode aktivasi: satu kode membuka satu komputer, dan Anda bisa memintanya lewat halaman masukan.',
          cta: 'Ke halaman unduhan',
        },
        {
          t: 'Pilih {name}',
          d: 'Buka katalog aplikasi AiBOX, cari {name} lalu tekan Pasang. AiBOX memeriksa apa yang sudah ada di komputer Anda dan hanya memasang yang belum ada.',
          cta: '',
        },
        {
          t: 'Ikuti wizard-nya',
          d: 'AiBOX memeriksa unduhannya. Kalau wizard di desktop menawarkan konfigurasi untuk aplikasi, sistem, dan penyedia Anda, tinjau dan konfirmasi di sana. Untuk penyiapan manual, ikuti panduan dan isi kredensial di dalam aplikasi. Setelah selesai, uji koneksinya di aplikasi.',
          cta: '',
        },
      ],
      done: 'Dipasang sampai benar-benar jalan.',
      manual: 'Lebih suka melakukannya manual? Panduan tertulis lengkap ada tepat di bawah.',
      manualCta: 'Baca panduan',
    },
    guide: {
      heading: 'Panduan pemasangan',
      lede: 'Langkah yang sama dalam bentuk tulisan — ikuti sesuai kecepatan Anda.',
      empty: 'Panduan tertulis untuk aplikasi ini masih disiapkan. Tiga langkah di atas sudah cukup untuk menjalankannya.',
    },
    providers: {
      heading: 'Penyiapan model / API key',
      lede: 'Lihat penyedia yang tersedia di sini. Pakai wizard desktop kalau ia menawarkan konfigurasi untuk kebutuhan Anda, atau ikuti panduan aplikasi untuk mengaturnya secara lokal.',
      local: 'Model lokal — tidak perlu API key.',
      oauth: 'Masuk dengan akun Anda saja — tidak perlu menyalin kunci.',
      apiKey: 'Anda perlu API key dari penyedianya.',
      getKey: 'Dapatkan kunci',
      sharedWith: 'Kunci yang sama berlaku untuk {count} aplikasi lain di sini.',
      writtenTo: 'Jalur konfigurasi dari katalog',
      tokensHubsDesc: 'API yang kompatibel dengan OpenAI dan Anthropic — satu kunci untuk 49 model, kredit dibayar sesuai pemakaian.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Langganan Claude',
        ollama: 'Ollama (lokal)',
        'openai-compatible': 'Endpoint apa pun yang kompatibel dengan OpenAI',
        'nous-portal': 'Nous Portal',
        custom: 'Endpoint khusus',
      },
    },
    faq: {
      heading: 'Pertanyaan umum',
      items: [
        {
          q: 'Aplikasi {name} jalan di platform apa saja?',
          a: 'Jalan di {platforms} — pasang dengan AiBOX di salah satunya.',
        },
        {
          q: 'Seberapa sulit memasang {name}?',
          a: 'Kesulitan {difficulty} dari 5. AiBOX yang mengunduh dan menyiapkan; bagian Anda hanya mengikuti wizard dan menempel kunci kalau aplikasinya memerlukannya.',
        },
        {
          q: 'Di mana {name} menyimpan data saya?',
          a: 'Semuanya tetap di komputer Anda: {dataPaths}. Untuk menghapus, hapus ini — tidak ada yang pernah diunggah.',
        },
        {
          q: 'Ada yang tidak berfungsi?',
          a: 'Langkah yang sudah usang, galat yang tidak Anda pahami, salah ketik — kabari kami dan halaman ini akan kami perbaiki.',
          link: { href: '/feedback/', label: 'Laporkan masalah' },
        },
      ],
    },
    changelog: {
      heading: 'Versi & pembaruan',
      versionH: 'Versi saat ini',
      updatedH: 'Data registry diperbarui',
      upstreamH: 'Proyek upstream',
      dailyNote: 'Nomor versi diperiksa ulang oleh probe kami setiap 6 jam — begitu upstream merilis versi baru, halaman ini ikut menyesuaikan.',
      liveNew: 'versi lebih baru · baru diperiksa',
      liveNote: 'Data halaman dibangun {stamp}; membuka halaman ini memeriksa ulang versi terbaru di browser Anda.',
      unknown: 'tidak tersedia',
    },
    feedback: {
      heading: 'Ada pertanyaan atau masalah?',
      body: 'Langkah yang salah, galat yang membingungkan, salah ketik — buka halaman masukan atau kirim email, dan seseorang akan melihatnya.',
      cta: 'Buka halaman masukan',
    },
  },

  chrome: {
    skip: 'Lompat ke konten',
  },
};

export default {
  ...dict,
  ...part0,
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
} as PagesPartial;
