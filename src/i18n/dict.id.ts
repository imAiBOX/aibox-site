// Salinan situs dalam Bahasa Indonesia. Kunci yang belum ada diisi bahasa Inggris oleh mergeFallback di dict.ts.
const dictId = {
  brand: 'AiBOX.im',
  brandSub: 'Kotak alat AI portabel',
  nav: {
    home: 'Beranda',
    catalog: 'Aplikasi',
    collections: 'Topik',
    topicCoding: 'Alat pemrograman AI',
    topicLocalModels: 'Jalankan model secara lokal',
    topicChatClients: 'Klien obrolan',
    download: 'Unduh',
    faq: 'Tanya jawab',
    about: 'Tentang',
    feedback: 'Masukan',
    privacy: 'Privasi',
  },
  hero: {
    title: 'Dipasang sampai benar-benar jalan.',
    lede: 'AiBOX memasang alat desktop untuk Anda — dari PC yang baru menyala sampai balasan model yang nyata. Tanpa terminal, tanpa hak admin, tanpa perlu menebak apa yang harus diketik.',
    cta: 'Unduh AiBOX',
    ctaHint: 'Windows · macOS · portabel, tanpa perlu memasang',
    secondary: 'Jelajahi katalog aplikasi',
    logoAlt: 'Logo AiBOX.im — wajah robot piksel di atas kata AiBOX.im',
  },
  steps: {
    title: 'Tiga langkah. Selesai.',
    items: [
      {
        t: 'Unduh AiBOX',
        d: 'Satu berkas portabel per platform. Klik dua kali dan langsung jalan — tanpa penginstal, tanpa permintaan izin admin.',
      },
      {
        t: 'Pilih aplikasi',
        d: 'Pilih dari katalog. AiBOX memeriksa apa yang sudah ada di komputer Anda sebelum menyentuh apa pun.',
      },
      {
        t: 'Ikuti petunjuknya',
        d: 'Dipasang berurutan, API key Anda diisi, dan aplikasinya dipastikan benar-benar menjawab.',
      },
    ],
    done: 'selesai',
  },
  catalog: {
    title: 'Katalog aplikasi',
    lede: 'Dirender saat build dari repositori publik aibox-registry — sumber data yang sama dengan yang dibaca penginstal.',
    sourceLive: 'langsung · dari registry',
    sourceFallback: 'sementara · registry tidak terjangkau',
    difficulty: 'Kesulitan',
    platforms: 'Platform',
    status: 'Status',
    empty: 'Belum ada aplikasi yang terbit — registry masih diisi.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: 'stabil',
    statusPreview: 'pratinjau',
    statusBuilding: 'sedang dibangun',
    statusPlanned: 'direncanakan',
    statusAvailable: 'tersedia',
    statusReady: 'siap',
    statusInstallable: 'bisa dipasang',
  },
  home: {
    recommended: {
      title: 'Mulai dari sini',
      lede: 'Dipilih dari katalog berdasarkan popularitas dan kemudahan menjalankannya.',
      count: (n: number) => `${n} aplikasi untuk memulai`,
      cta: 'Lihat semua aplikasi',
      reasons: {
        beginnerOneKey: 'paling mudah · satu kunci untuk banyak penyedia',
        oneKey: 'satu kunci berlaku untuk banyak penyedia',
        beginner: 'kesulitan rendah — cocok untuk pemasangan pertama',
        popular: 'banyak dipakai pengguna',
        general: 'langsung bisa dipakai setelah terpasang',
      },
    },
    categories: {
      title: 'Telusuri per kategori',
      lede: 'Sumber data yang sama dengan penginstal. Jumlahnya diperbarui setiap build.',
      all: 'Semua',
      jump: 'Lompat ke kategori ini',
    },
    allApps: {
      title: 'Semua aplikasi',
      count: (n: number) => `${n}`,
      open: 'Tampilkan semua aplikasi',
      close: 'Sembunyikan daftar',
      hint: 'Seluruh aplikasi di katalog, dikelompokkan per kategori — tetap ada di halaman ini supaya tautannya berfungsi tanpa JavaScript.',
      searchPlaceholder: 'Cari di semua aplikasi — nama atau kategori…',
      noMatches: 'Tidak ada yang cocok — coba kata lain, atau hapus pencarian.',
      clear: 'Hapus',
      cta: 'Buka halaman katalog lengkap',
    },
  },
  footer: {
    note: 'Situs statis, tanpa backend, tanpa cookie. Kunjungan anonim diukur dengan Cloudflare Web Analytics (tanpa cookie).',
    copy: '© 2026 AiBOX.im · data dari GitHub, disajikan sebagai HTML statis.',
    independent: 'Aibox adalah proyek komunitas independen dan tidak berafiliasi dengan aplikasi resmi yang terdaftar.',
    github: 'GitHub',
    linksTitle: 'Halaman',
    builtAt: 'Dibangun',
    staleHint: 'Data terlihat lama? Muat ulang',
  },
  labels: {
    viewGuide: 'Lihat panduan',
    appFolder: 'folder milik aplikasi itu sendiri',
    officialBrandMark: 'logo merek resmi',
    statsPaused: 'Statistik dijeda',
  },
  notice: {
    untranslated: (name: string) => `Halaman ini belum tersedia dalam ${name}. Untuk sementara ditampilkan dalam bahasa Inggris.`,
    englishVersion: 'English',
    downloadUpgrade:
      'Kalau Anda memakai AiBOX v0.1.20 atau lebih lama, perbarui dulu. Sampai itu dilakukan, ikuti petunjuk hapus resmi untuk OpenClaw, Cline, Continue, Pi, atau Nanobot. Jangan menghapus atau memasang ulang aplikasi tersebut dari dalam AiBOX.',
  },
  seo: {
    home: {
      title: 'AiBOX - Dipasang sampai benar-benar jalan | aibox.im',
      desc: 'AiBOX memasang alat AI desktop untuk Anda: memeriksa PC, memasang berurutan, mengisi API key Anda, lalu membuktikan semuanya jalan. Portabel, tanpa hak admin.',
    },
    apps: {
      title: 'Katalog aplikasi - alat AI yang bisa dipasang AiBOX | aibox.im',
      desc: 'Katalog aplikasi AiBOX: kesulitan, platform, dan status dalam satu pandangan. Datanya berasal dari registry GitHub dan diperiksa setiap hari.',
    },
    collections: {
      coding: {
        title: 'Alat pemrograman AI mana yang cocok? — pasang dengan AiBOX | aibox.im',
        desc: 'Tujuh alat pemrograman AI dibandingkan: yang hidup di dalam VS Code, yang hidup di terminal, dan editor dengan AI bawaan. Semuanya bisa dipasang dengan AiBOX.',
      },
      localModels: {
        title: 'Jalankan model AI di komputer sendiri — pasang dengan AiBOX | aibox.im',
        desc: 'Jalankan model AI terbuka di komputer sendiri — tanpa API key, tanpa tagihan, tanpa data keluar dari mesin Anda. Pilih mesinnya, lalu pilih klien yang bisa mengobrol dengannya.',
      },
      chatClients: {
        title: 'Mengobrol dengan AI — pilih klien Anda | aibox.im',
        desc: 'Enam klien obrolan AI dibandingkan: jendela obrolan sehari-hari, ruang kerja lengkap dengan memori dan alat MCP, serta antarmuka untuk bermain peran. Semuanya bisa dipasang dengan AiBOX.',
      },
    },
    download: {
      title: 'Unduh AiBOX - versi portabel Windows & macOS lengkap dengan checksum | aibox.im',
      desc: 'Unduh AiBOX versi portabel untuk Windows atau macOS — tanpa penginstal, tanpa hak admin. Versi, checksum SHA-256, serta panduan SmartScreen / Gatekeeper sudah termasuk.',
    },
    faq: {
      title: 'Tanya jawab - memasang aplikasi AI tanpa terminal | aibox.im',
      desc: 'Jawaban lugas: perlukah terminal, amankah, bagaimana dengan hak admin, cara menghapus, di mana API key Anda disimpan, dan apa yang bisa dilakukan saat jaringan bermasalah.',
    },
    about: {
      title: 'Tentang AiBOX - proyek komunitas independen | aibox.im',
      desc: 'Apa itu AiBOX dan apa yang bukan: penginstal portabel yang independen dan bersumber terbuka, yang membuat alat AI desktop benar-benar berfungsi.',
    },
    feedback: {
      title: 'Masukan - issue GitHub dan email | aibox.im',
      desc: 'Menemukan bug atau pemasangan yang tidak pernah selesai? Buka issue di GitHub atau kirim email ke hi@aibox.im — diagnostik yang sudah disensor paling membantu.',
    },
    privacy: {
      title: 'Privasi - tanpa cookie, hitungan anonim, kunci Anda tidak melewati kami | aibox.im',
      desc: 'Privasi AiBOX: tanpa cookie, API key Anda tetap di komputer Anda, catatan tetap lokal — dan inilah persisnya data penggunaan anonim yang dikumpulkan, serta cara mematikannya.',
    },
    gatekeeper: {
      title: 'macOS memblokir aplikasi - klik kanan untuk membuka dalam empat langkah | aibox.im',
      desc: '“macOS tidak dapat memverifikasi pengembang” dalam empat langkah: klik kanan → Buka → izinkan di Privasi & Keamanan → selesai. Kenapa terjadi dan cara memeriksa checksum.',
    },
    smartscreen: {
      title: 'Peringatan Windows SmartScreen - lanjutkan pemasangan dalam empat langkah | aibox.im',
      desc: '“Windows melindungi PC Anda” dalam empat langkah: Info selengkapnya → Jalankan saja → konfirmasi → buka. Termasuk cara memeriksa SHA-256.',
    },
    netcheck: {
      title: 'Periksa jaringan sendiri - unduhan lambat dan galat pemasangan | aibox.im',
      desc: 'Unduhan lambat atau ada galat jaringan di tengah pemasangan? Lima pemeriksaan: internet, keterjangkauan GitHub, jaringan lain, biarkan AiBOX beralih mirror, ekspor diagnostik.',
    },
    openclaw: {
      title: 'Panduan pemasangan OpenClaw 2026 - atur tanpa terminal | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `Panduan pemasangan OpenClaw: tiga langkah memasang, penyiapan API key lewat ${pathCount} jalur (${pathNames}), kebutuhan sistem, dan tanya jawab.`,
    },
    landing: {
      title: (name: string) => `Panduan pasang & atur ${name} | aibox.im`,
      desc: (name: string, tagline: string) =>
        `Panduan pemasangan ${name}: tiga langkah untuk mengaturnya — ${tagline || 'kebutuhan sistem, penyiapan model, dan tanya jawab dalam satu halaman.'}`,
      descShort: (raw: string) => `${raw} — kebutuhan sistem, versi, dan tanya jawab.`,
    },
  },
};

export default dictId;
