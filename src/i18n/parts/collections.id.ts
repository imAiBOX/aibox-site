// 内容页片段：collections · Bahasa Indonesia（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'Alat koding dengan AI',
      lede: 'Tujuh cara membiarkan AI menulis kode bersama Anda. Pilih yang paling cocok dengan cara Anda bekerja.',
      sourceNote: 'Semua alat di bawah ini dipasang oleh AiBOX, di Windows maupun macOS, dengan unduhan yang sudah diperiksa.',
      pickTitle: 'Pilih yang mana?',
      viewGuide: 'Baca panduannya',
      backToCatalog: 'Kembali ke katalog lengkap',
      groups: [
        {
          title: 'Tambahan untuk editor yang sudah Anda pakai',
          note: 'Editornya tetap milik Anda; AI ikut masuk ke dalamnya.',
          items: {
            cline: {
              when: 'Anda sehari-hari di VS Code dan ingin agen yang hati-hati',
              detail: 'Mengubah berkas, menjalankan perintah, dan menelusuri web — tapi bertanya dulu di setiap langkah.',
            },
            continue: {
              when: 'Anda ingin pelengkapan otomatis dan obrolan sekaligus',
              detail: 'Tambahan untuk VS Code dan JetBrains: mengubah lewat obrolan, pelengkapan otomatis, perubahan di beberapa berkas.',
            },
          },
        },
        {
          title: 'Terminal dan editor milik sendiri',
          note: 'Mereka membawa ruang kerjanya sendiri, bukan menumpang di editor Anda.',
          items: {
            aider: {
              when: 'Anda hidup di terminal dan di git',
              detail: 'Ngoding berdua di shell Anda, sambil terus membuat commit. Jalan dengan semua model besar.',
            },
            zed: {
              when: 'Anda ingin editor cepat dengan AI bawaan',
              detail: 'Editor asli berbasis Rust yang langsung terbuka, ada panel agen dan bisa disambungkan ke agen luar.',
            },
            codex: {
              when: 'Anda ingin agen koding dari OpenAI',
              detail: 'Satu berkas yang bisa langsung dijalankan: beri tugas, ia mengubah kode dan menjalankan perintah.',
            },
            opencode: {
              when: 'Anda ingin aplikasi desktop sekaligus TUI di terminal',
              detail: 'Lisensi MIT; jalan dengan OpenRouter, Anthropic, atau model lokal.',
            },
            pi: {
              when: 'Anda ingin kotak alat agen yang bisa Anda bentuk sendiri',
              detail: 'Antarmuka model yang seragam, putaran agen, TUI, dan CLI koding — semuanya menyatu, tanpa Node.',
            },
          },
        },
      ],
      ctaH: 'Mau pasang satu?',
      cta: 'Unduh AiBOX',
    },
    chatClients: {
      title: 'Ngobrol dengan AI: pilih klien yang mana?',
      lede: 'Enam klien obrolan yang sama sekali berbeda. Pilih menurut apa yang benar-benar ingin Anda lakukan.',
      sourceNote: 'Semua alat di bawah ini dipasang oleh AiBOX, di Windows maupun macOS, dengan unduhan yang sudah diperiksa.',
      pickTitle: 'Pilih yang mana?',
      viewGuide: 'Baca panduannya',
      backToCatalog: 'Kembali ke katalog lengkap',
      groups: [
        {
          title: 'Obrolan sehari-hari',
          note: 'Jendela obrolan biasa; penyedia model bisa diganti sesuka Anda.',
          items: {
            chatbox: {
              when: 'Anda ingin jendela obrolan kecil yang bersih',
              detail: 'Ringan dan sederhana: kuncinya Anda siapkan sendiri, dan obrolan Anda tetap di komputer Anda.',
            },
            'cherry-studio': {
              when: 'Anda ingin ruang kerja desktop yang rapi',
              detail: 'Obrolan, bantuan koding, dan terjemahan dalam satu aplikasi, dengan banyak penyedia tersambung sekaligus.',
            },
          },
        },
        {
          title: 'Ruang kerja lengkap',
          note: 'Bukan hanya obrolan: dokumen Anda sendiri, beberapa agen sekaligus, memori, dan alat MCP.',
          items: {
            lobechat: {
              when: 'Anda ingin fitur sebanyak mungkin dalam satu klien',
              detail: 'Lima penyedia cloud plus Ollama lokal, lengkap dengan obrolan banyak agen, memori, dan alat MCP.',
            },
            jan: {
              when: 'Anda ingin tetap jalan saat tanpa internet',
              detail: 'Ruang kerja yang mengutamakan mode offline: obrolan, dokumen, dan asisten semua ada di komputer Anda.',
            },
            'anything-llm': {
              when: 'Anda ingin bertanya soal berkas Anda sendiri',
              detail: 'Masukkan dokumen, dan itu menjadi basis pengetahuan pribadi; jawabannya menyebutkan sumbernya.',
            },
          },
        },
        {
          title: 'Bermain peran',
          note: 'Obrolan yang digerakkan karakter: lain urusan dengan «tanya, lalu dijawab».',
          items: {
            sillytavern: {
              when: 'Anda ingin cerita yang digerakkan karakter',
              detail: 'Jalan di browser komputer Anda, secara lokal. Perlu Git dan Node.js 18+ dulu, satu-satunya langkah persiapan di sini.',
            },
          },
        },
      ],
      ctaH: 'Mau pasang satu?',
      cta: 'Unduh AiBOX',
    },
    localModels: {
      title: 'Menjalankan model AI di komputer sendiri',
      lede: 'Tanpa kunci API, tanpa tagihan bulanan, dan data tidak keluar dari komputer Anda: pilih satu mesin, lalu klien yang berbicara dengannya.',
      sourceNote: 'Semua alat di bawah ini dipasang oleh AiBOX, di Windows maupun macOS, dengan unduhan yang sudah diperiksa.',
      pickTitle: 'Bagaimana semuanya tersambung',
      viewGuide: 'Baca panduannya',
      backToCatalog: 'Kembali ke katalog lengkap',
      groups: [
        {
          title: 'Langkah 1 — mesin yang menjalankan model',
          note: 'Pasang salah satu lebih dulu. Ia mengunduh data model dan menjalankannya di komputer Anda.',
          items: {
            ollama: {
              when: 'Anda ingin jalan termudah, dan pilihan model terbanyak',
              detail: 'Satu perintah menjalankan ribuan model terbuka (Llama, Qwen, Gemma…). Juga jadi dasar alat gambar dan video.',
            },
            gpt4all: {
              when: 'Anda ingin aplikasi desktop dengan tampilan yang ramah',
              detail: 'Aplikasi offline dari Nomic: mengobrol dan menyusun pustaka dokumen lokal, tanpa memanggil API sama sekali.',
            },
            llamafile: {
              when: 'Anda ingin ukurannya sekecil mungkin',
              detail: 'Penjalan satu berkas dari Mozilla: satu berkas yang bisa dijalankan plus satu berkas GGUF, sudah jadi server obrolan utuh.',
            },
          },
        },
        {
          title: 'Langkah 2 — klien yang menyambung ke mesin itu',
          note: 'Mereka berbicara dengan mesin lokal (Ollama), bukan API cloud berbayar.',
          items: {
            chatbox: {
              when: 'Anda ingin jendela obrolan yang bersih',
              detail: 'Klien obrolan desktop yang bisa tersambung ke model Ollama lokal maupun ke penyedia cloud.',
            },
            'cherry-studio': {
              when: 'Anda ingin banyak penyedia di satu tempat',
              detail: 'Klien desktop banyak model: API cloud dan model lokal Anda sendiri, berdampingan.',
            },
            lobechat: {
              when: 'Anda ingin obrolan web yang Anda jalankan sendiri',
              detail: 'Antarmuka obrolan sumber terbuka yang bisa dijalankan di komputer Anda atau di server.',
            },
          },
        },
      ],
      ctaH: 'Mau pasang satu?',
      cta: 'Unduh AiBOX',
    },
  },
};
export default part;
