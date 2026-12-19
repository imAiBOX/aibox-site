// 站内内容页双语字典（download/faq/about/privacy/feedback/guides）
// 约定与 dict.ts 一致：en 为基线语言（key 必须齐全），zh 结构对齐回落 en。
// 文案原则：人话、小白视角、不用术语；导航/页脚/按钮中文 ≤12 字符。
//
// 2026-12-08 多语言波 0：`Lang` 从 `'en' | 'zh'` 放宽为 `string`（13 语种路由段），
// 未译语种在 `pt()` 里回落到 en —— 与 `dict.ts` 的 `t()` 同一套「逐键回落」语义。

import pagesZhTw from './pages.zh-tw.ts';
import pagesJa from './pages.ja.ts';
import pagesKo from './pages.ko.ts';
import pagesFr from './pages.fr.ts';
import pagesDe from './pages.de.ts';
import pagesEs from './pages.es.ts';
import pagesPt from './pages.pt.ts';
import pagesId from './pages.id.ts';
import pagesHi from './pages.hi.ts';
import pagesVi from './pages.vi.ts';
import pagesTr from './pages.tr.ts';

export type Lang = string;

const en = {
  download: {
    title: 'Download AiBOX',
    lede: 'One file. Double-click and it runs — nothing to install, no administrator rights, no changes to your system. The first run asks for one activation code: one code unlocks one machine, and you can request one from the feedback page.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64-bit · portable',
      cta: 'Download for Windows',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · portable',
      cta: 'Download for macOS',
      help: 'macOS won’t open the app? Read the Gatekeeper guide',
    },
    release: {
      heading: 'This release',
      version: 'Version',
      file: 'File',
      size: 'Size',
      sha: 'SHA-256',
      published: 'Published',
      copy: 'Copy',
      copied: 'Copied',
      checking: 'Fetching the latest release…',
      live: 'live · GitHub API',
      cached: 'cached · 5 min',
      snapshot: 'build-time snapshot',
      unavailable: 'Release details are unavailable right now — the button above still works.',
      allReleases: 'All releases on GitHub',
      shaNote: 'Compare this with your downloaded file. They must match exactly — if they do not, do not run the file.',
    },
    gatekeeper: {
      heading: 'macOS won’t open the app?',
      body: 'That is Gatekeeper checking an app Apple has not notarized yet. A few clicks and you are in — no terminal needed.',
      cta: 'Open the step-by-step guide',
    },
    smartscreen: {
      heading: 'Windows says “unknown publisher”?',
      body: 'First time you run a downloaded file, Windows asks you to double-check. It is not a virus warning about AiBOX. Four taps and you are in.',
      cta: 'Open the step-by-step guide',
    },
    integrity: {
      heading: 'How to know the file is real',
      body: 'Every release file has a public SHA-256 checksum, shown above. AiBOX also checks every download against the in-app manifest before installing it.',
    },
    sources: {
      heading: 'Three places to download from',
      lede: 'All three serve the same file with the same SHA-256. Start with GitHub; if it is slow or blocked, pick one of the other two.',
      default: 'Default',
      github: 'GitHub',
      githubNote: 'Default. Direct from our public GitHub Releases page.',
      zenodo: 'Zenodo',
      zenodoNote: 'An open-science archive that keeps a permanent DOI copy.',
      official: 'aibox.im',
      officialNote: 'Our own server — the backup copy hosted on this site.',
    },
  },

  faq: {
    title: 'FAQ',
    lede: 'Plain answers to the questions people actually ask.',
    items: [
      {
        q: 'Do I have to type commands?',
        a: 'No. Everything is buttons and clicks: pick an app, follow the prompts, paste your API key when asked. You never open a terminal.',
      },
      {
        q: 'Is it safe? Will it steal my API key?',
        a: 'Your key is written straight into the app’s own config file on your own computer, and the app then talks to your provider directly. AiBOX never uploads it and no AiBOX server needs it — we could not read it even if we wanted to. The download itself is verifiable: every release publishes its SHA-256 checksum, and AiBOX checks it before installing anything.',
      },
      {
        q: 'Does it need administrator rights?',
        a: 'No. AiBOX is portable: no installer, no registry changes, no admin prompts. It only writes to its own data folder and to the apps it sets up.',
      },
      {
        q: 'How do I uninstall it?',
        a: 'Delete the AiBOX file — that is the whole uninstall. It keeps its notes in a small data folder you can delete too. Uninstalling the apps you installed is done inside each app.',
        link: { href: '/feedback/', label: 'Something broken? Tell us' },
      },
      {
        q: 'Where is my API key stored?',
        a: 'In the target app’s config file, in your own user folder. You can open it, edit it or delete it whenever you like. AiBOX never uploads it anywhere.',
      },
      {
        q: 'The download is slow, or installation stops on network errors',
        a: 'Usually a network reachability problem. There is a short self-check you can follow — it takes two minutes and fixes most cases.',
        link: { href: '/guides/network-selfcheck/', label: 'Open the network self-check' },
      },
      {
        q: 'Windows warns me with “unknown publisher” — is that bad?',
        a: 'That is SmartScreen doing its job for unsigned apps: Windows has simply not seen this file before. Four clicks get you past it, and the checksum above proves the file is ours.',
        link: { href: '/guides/smartscreen/', label: 'Open the SmartScreen guide' },
      },
      {
        q: 'macOS says it “cannot verify the developer” — can I still open it?',
        a: 'Yes. That is Gatekeeper checking an app Apple has not notarized yet. Right-click it in Applications and choose Open, confirm, and if it still blocks, allow it once in Privacy & Security. It will not ask again.',
        link: { href: '/guides/gatekeeper/', label: 'Open the Gatekeeper guide' },
      },
      {
        q: 'Does it work on macOS?',
        a: 'Yes. There is a macOS build too — macOS 12 or newer, works on both Intel and Apple Silicon, and it is the same portable file: download it, drag it into Applications, done.',
        link: { href: '/download/', label: 'Go to the download page' },
      },
      {
        q: 'How much does it cost?',
        a: 'The download is free, but unlocking it on a machine takes one activation code (one code per device — request it from the feedback page). No subscription and nothing to renew: you only pay the model provider behind your own API key, and nothing at all on the local Ollama path. ',
      },
      {
        q: 'Can I use the same code on a second computer?',
        a: 'One code unlocks one machine. If you move to a new PC, write to us through the feedback page and we move the code over — you do not buy a second one for yourself.',
        link: { href: '/feedback/', label: 'Ask us to move it' },
      },
      {
        q: 'How do I get a file from my phone onto the PC?',
        a: 'Open Settings → Phone inside AiBOX (0.1.69 and later) and it shows a QR code. Scan it with the phone camera, open cryptokey.im in the phone browser, and the two pair over your own Wi-Fi — the file goes straight from the phone to the PC and is never uploaded to us.',
      },
      {
        q: 'Something went wrong — what now?',
        a: 'When AiBOX shows an error, press “send report” on that screen: you see what will be sent first, and it is already scrubbed of secrets. You can also export the diagnostics file and email it to us. A human reads these.',
        link: { href: '/feedback/', label: 'How to report a problem' },
      },
    ],
  },

  about: {
    title: 'About AiBOX',
    lede: 'AiBOX (Smart Box) installs desktop AI tools for people who want them to work — and it does not call it done until they do.',
    blocks: [
      {
        h: 'What it is',
        p: 'A small portable program for Windows and macOS. You pick an app from the catalog, AiBOX reads your machine, installs what is missing in order, writes your API key into the app, and then sends a real request to prove the app answers. If something is in the way, it clears it — in plain language, one step at a time.',
      },
      {
        h: 'What it does today',
        p: 'Installs 40+ desktop AI apps from a catalog whose downloads and checksums are verified on every release. One activation code per machine — no account, no subscription, nothing to renew. A message centre for announcements and support notes. Phone-to-PC file transfer over your own Wi-Fi. One-click problem reports. Its own update channel, so you are never stuck on an old build because a download source is slow.',
      },
      {
        h: 'What it is not',
        p: 'AiBOX is not a store, not a cloud service, and not a chat app. It is a toolbox: it gets your tools installed and working, then gets out of the way.',
      },
      {
        h: 'Independent by design',
        p: 'Aibox is an independent community project and is not affiliated with the official apps listed in the catalog. Their names and trademarks belong to their respective owners. We just install them.',
      },
      {
        h: 'Source and verification',
        p: 'The AiBOX installer’s source code is no longer public. What remains public is what you need to verify it: the app catalog data and the website source (aibox-registry, aibox-site), plus the SHA-256 checksum of every release, shown on the download page and checked automatically before the app installs anything.',
      },
    ],
    contactH: 'Contact',
    contact: 'Questions, partnerships or press: hi@aibox.im. The fastest bug report is the in-app one-click report; email reaches the same inbox.',
    github: 'GitHub organization',
  },

  privacy: {
    title: 'Privacy',
    lede: 'No account, no tracking cookies, no profile of you — and your API keys never leave your computer.',
    blocks: [
      {
        h: 'This website',
        p: 'Pages are served by Cloudflare. We do not set tracking cookies or persistent visitor identifiers. Download buttons point straight at files served from aibox.im by Cloudflare Pages — no redirect through a third party that could log you. Cloudflare may process standard request logs for operations and security.',
      },
      {
        h: 'Your API key',
        a: '',
        p: 'Your key is written only into the target app’s config file on your own computer. It never travels to us — we run no service that could receive it, and we would not want it.',
      },
      {
        h: 'The download page',
        p: 'The version and checksum on the download page come from a build-time snapshot of the release, re-verified by our CI before each deploy — your browser makes no request to GitHub for them. App pages may re-check a newer version from the public aibox-registry through a small proxy of ours, which caches the answer for a few minutes and keeps no record of who asked.',
      },
      {
        h: 'Logs and diagnostics',
        p: 'Application logs stay on your machine. When AiBOX shows an error, the “send report” button sends a report you chose to send yourself; exported diagnostics work the same way — secrets are scrubbed before anything is written or sent. Nothing leaves on its own.',
      },
      {
        h: 'Honest limits',
        p: 'Cloudflare keeps standard server logs (IP address, requested page) for its own operation and security. We do not use them to build profiles or share them with advertisers. If that ever changes, this page will say so first.',
      },
    ],
    contactH: 'Questions about this page',
    contact: 'Email hi@aibox.im — we answer in plain language.',
  },

  docs: {
    title: 'How to use AiBOX',
    description:
      'Activate it once, pick an app, let AiBOX download and verify it, and start using it. Guides for every app are here.',
    stepsTitle: 'Four steps',
    step1: 'Open AiBOX and paste your activation code. One code unlocks one machine — request it from the feedback page.',
    step2: 'Pick the app you want from the catalog.',
    step3: 'Click Start install. AiBOX downloads the file, checks it is exactly what it should be, and installs what is missing in the right order.',
    step4: 'Open the installed app and follow its own setup guide — the key is already written where it belongs.',
    appsTitle: 'App guides',
    appsDesc: 'Every app has its own page with a step-by-step tutorial.',
    guidesTitle: 'Common questions',
    guideGatekeeper: 'macOS says "cannot open" — what to do',
    guideSmartscreen: 'Windows says "unknown publisher" — what to do',
    guideNetwork: 'Downloads are slow or fail — check your connection',
    downloadCta: 'Download AiBOX',
    catalogCta: 'Browse all apps',
    feedbackCta: 'Report a problem',
  },

  feedback: {
    title: 'Feedback',
    lede: 'Found a bug, or something did not install? Pick the fastest channel below.',
    channels: [
      {
        h: 'Installer problems',
        p: 'Crashes, wrong error messages, an app that refuses to install: use the in-app one-click report on the error screen (you see exactly what will be sent, secrets already scrubbed), or email hi@aibox.im with what you were doing and what you saw.',
        cta: 'Email hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'This website',
        p: 'Broken links, wrong instructions, typos: email hi@aibox.im and mention which page.',
        cta: 'Email hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Email',
        p: 'Anything else — questions, partnerships, press — goes to our inbox and a human reads it.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Tip: let AiBOX send it for you',
    diag: 'When AiBOX shows an error, that screen now has a “send report” button. You see the exact text before anything leaves your machine, secrets are already scrubbed, and nothing is ever sent on its own. Exporting the diagnostics file and attaching it by hand still works too.',
  },

  smartscreen: {
    title: 'Windows SmartScreen warning — what to do',
    lede: 'First run of any downloaded file triggers this. It is not a virus warning about AiBOX. Four taps and you are in.',
    intro: 'When does it appear?',
    introBody:
      'Only the first time you run a file downloaded from the internet. Windows has not seen this file before, so it asks you to double-check.',
    stepsH: 'Four taps',
    steps: [
      { t: 'Click “More info”', d: 'The blue “Windows protected your PC” screen hides the buttons. “More info” reveals them.' },
      { t: 'Click “Run anyway”', d: 'It sits at the bottom of the dialog, next to “Don’t run”. We want “Run anyway”.' },
      { t: 'Confirm if asked', d: 'A User Account Control box may pop up. Choose “Yes”.' },
      { t: 'You are in', d: 'AiBOX opens. This dialog will not appear again for this file.' },
    ],
    shaH: 'How to check the file is genuine',
    shaBody:
      'Every release file has a SHA-256 checksum, published on the download page. Compare it with your downloaded file — if they differ, do not run the file. AiBOX also verifies every download automatically before installing.',
    shaCta: 'Open the download page',
    noteH: 'Why does this happen at all?',
    noteBody:
      'AiBOX is an unsigned portable app for now — code-signing certificates cost money we would rather spend on the tool itself. Once enough people use it, we buy a certificate and this dialog disappears. Until then, the checksum above is your proof.',
    safetyH: 'One rule, always',
    safetyBody: 'Never send your API key to anyone. AiBOX asks for it only to write it into the app’s config file on your own computer.',
    back: 'Back to home',
  },

  gatekeeper: {
    title: 'macOS says it cannot verify the app',
    lede: 'The first time you open AiBOX on a Mac, macOS stops it. It is not a virus warning. Four steps and you are in.',
    intro: 'When does it appear?',
    introBody:
      'Only the first time you open the app you downloaded. macOS has not seen this developer before, so it asks you to double-check.',
    stepsH: 'Four steps',
    steps: [
      {
        t: 'Right-click the app in Applications',
        d: 'Open Finder → Applications, find AiBOX, then Control-click (or two-finger click) and choose “Open”. A plain double-click just refuses to run.',
      },
      {
        t: 'Click “Open” in the dialog',
        d: 'The popup says macOS cannot verify the developer. The “Open” button is there — it only shows up when you right-click.',
      },
      {
        t: 'Still blocked? Allow it once',
        d: 'System Settings → Privacy & Security → scroll to the bottom → “Open Anyway”, then confirm the same dialog one more time.',
      },
      { t: 'You are in', d: 'AiBOX opens. macOS will not ask you again for this app.' },
    ],
    shaH: 'How to check the file is genuine',
    shaBody:
      'Every release file has a SHA-256 checksum, shown on the download page. Compare it with the file you downloaded — if they differ, do not run it.',
    shaCta: 'Open the download page',
    noteH: 'Why does this happen?',
    noteBody:
      'The macOS build is signed ad-hoc — enough to run, but not with an Apple Developer ID. Notarizing with Apple costs $99 a year, which we have not paid (yet), so macOS cannot check who made it. We may notarize later, and this whole dialog will disappear. Until then, the checksum above is your proof.',
    safetyH: 'One rule, always',
    safetyBody: 'Never send your API key to anyone. AiBOX asks for it only to write it into the app’s config file on your own computer.',
    back: 'Back to home',
  },

  netcheck: {
    title: 'Network self-check',
    lede: 'Slow download, or installation stops with a network error? Two minutes of checking fixes most cases.',
    stepsH: 'Work down the list',
    steps: [
      { t: 'Is the internet working at all?', d: 'Open any website in your browser. If nothing loads, fix that first — this guide cannot help with a dead connection.' },
      { t: 'Can you reach the download hosts?', d: 'AiBOX itself is served from aibox.im; app packages come from sources listed in the catalog, many on GitHub. If aibox.im or github.com will not open, downloads cannot get through.' },
      { t: 'Try a different network', d: 'Switch to your phone’s hotspot for a minute. If it works there, your usual network (or its proxy/VPN settings) is the problem.' },
      { t: 'Let AiBOX switch sources', d: 'AiBOX tries several download mirrors in turn and tells you when it switches. If one source fails, it moves to the next by itself — just let it finish.' },
      { t: 'Still stuck? Export diagnostics', d: 'AiBOX can write a scrubbed report of what your machine saw. Send it with the in-app one-click report or email hi@aibox.im — we will look at the actual numbers instead of guessing.' },
    ],
    faqLinkH: 'More questions',
    faqLink: 'The FAQ covers keys, uninstalling and SmartScreen.',
    faqCta: 'Open the FAQ',
    feedbackCta: 'Report a problem',
    back: 'Back to home',
  },

  apps: {
    title: 'App catalog',
    lede: 'Everything AiBOX can install for you — difficulty, platforms and status at a glance.',
    sourceLive: 'live · from registry',
    sourceFallback: 'placeholder · registry unavailable',
    sourceNote: 'Data comes from the public GitHub registry (aibox-registry) and is re-checked every day.',
    empty: 'No apps published yet — the registry is still being filled in.',
    viewGuide: 'View guide',
    categories: {
      coding: 'Coding assistants',
      chat: 'Chat clients',
      'local-llm': 'Local models',
      'local-server': 'Local server',
      audio: 'Audio',
      video: 'Video',
      'image-tool': 'Image tools',
      notes: 'Meeting notes',
      translate: 'Translation',
      knowledge: 'Knowledge & notes',
      media: 'Media & creative',
      agent: 'Agents & gateways',
      devtool: 'Dev tools',
      automation: 'Automation',
      productivity: 'Productivity',
      utility: 'Utilities',
      other: 'Other',
    },
    searchPlaceholder: 'Search apps — name or category…',
    noMatches: 'Nothing matches — try another word, or clear the search.',
    clear: 'Clear',
    ctaH: 'Want one installed?',
    cta: 'Download AiBOX',
  },

  openclaw: {
    hero: {
      eyebrow: 'App guide',
      lede: 'OpenClaw connects large models to your chats — Telegram, WhatsApp and more. AiBOX installs it and fills in your key.',
      cta: 'Download AiBOX',
      jumpReq: 'System requirements',
      jumpConfig: 'Key setup',
      back: 'Back to catalog',
      alt: 'OpenClaw lobster mark',
    },
    requirements: {
      heading: 'System requirements',
      nodeH: 'Node.js (the engine OpenClaw runs on)',
      rec: 'Recommended',
      ok: 'Supported',
      bad: 'Not supported by OpenClaw',
      nodeNote: 'Your Node too old? AiBOX installs a fresh supported one for you and leaves the Node you already have untouched.',
      osH: 'Platforms',
      placeholder: 'placeholder · registry unavailable',
    },
    install: {
      heading: 'Install in three steps',
      steps: [
        {
          t: 'Install AiBOX',
          d: 'One portable file for Windows and macOS. Double-click and it runs — no installer, no administrator rights.',
          cta: 'Go to download',
        },
        { t: 'Pick OpenClaw', d: 'AiBOX checks what your machine already has, then installs what is missing — in order, automatically.', cta: '' },
        { t: 'Follow the wizard', d: 'It fills in your API key, writes the config file and sends a real test message. You just click.', cta: '' },
      ],
      done: 'Installed until it works.',
    },
    config: {
      heading: 'API key setup — {count} paths',
      lede: 'An API key (a long password that proves the request is really from you) is what lets OpenClaw talk to a model provider. Pick whichever path fits you.',
      autoNote: 'Installing through AiBOX does this step for you automatically — this page is for people who want to do it by hand.',
      safetyH: 'Three rules for your key',
      safety: [
        'Never send it to anyone — no support agent ever needs your key.',
        'Blur it in screenshots and chats.',
        'If it leaks, revoke it in the provider’s dashboard and make a new one.',
      ],
      writeH: 'Where the key is written',
      writeNote: 'OpenClaw’s own config file, in your own user folder. AiBOX backs it up before writing and keeps your other settings.',
      getKeyH: 'How to get a key',
      sharedWith: 'The same key works for {count} other apps here.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Recommended',
          rebate: 'Affiliate disclosure: if you sign up through our link we may earn a commission — it never changes what you pay.',
          why: 'One key for every model, and it accepts RMB cards. The default pick for beginners.',
          steps: ['Open openrouter.ai/keys and sign in.', 'Top up a small balance — RMB cards are accepted.', 'Press “Create Key” and copy the string it shows.'],
          keyHint: 'Starts with sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'The official Claude API — the direct route from the maker.',
          steps: ['Open console.anthropic.com and sign up or log in.', 'Add credit under Settings → Billing.', 'Open Settings → Keys and press “Create Key”.'],
          keyHint: 'Starts with sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'The official OpenAI API for GPT models.',
          steps: ['Open platform.openai.com and sign up or log in.', 'Add credit — a payment card is required.', 'Open API keys and press “Create new secret key”.'],
          keyHint: 'Starts with sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'A Google account is enough, and there is a free tier to try things out.',
          steps: ['Open aistudio.google.com and sign in with your Google account.', 'Press “Create API key”.', 'Copy the string it shows.'],
          keyHint: 'Starts with AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude subscription',
          tag: '',
          rebate: '',
          why: 'Already pay for Claude? Reuse your subscription — no key to copy, you just sign in.',
          steps: ['Choose the Claude sign-in option in the wizard.', 'Log in with your Claude account and approve access.', 'Done — your subscription quota is used, nothing extra to buy.'],
          keyHint: 'No key — you sign in instead',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Local Ollama',
          tag: '',
          rebate: '',
          why: 'Runs fully offline and free on your own machine. Needs 8GB+ memory, and the model download takes a while.',
          steps: ['Install Ollama from ollama.com/download.', 'Download a small model (the wizard suggests one).', 'Point OpenClaw at the local address http://127.0.0.1:11434.'],
          keyHint: 'No key needed',
          note: 'AiBOX does not support this path yet — set it up manually for now.',
        },
      ],
      /** TokensHubs 路径卡（产品拍板）：en/zh 成对，openclaw 页「去哪弄 key」区插卡用 */
      tokensHubsPath: {
        tag: 'Recommended',
        why: 'One key for 49 models across Claude, GPT, Gemini and more — OpenAI- and Anthropic-compatible relay, credit-based, top up via USDT/WeChat/Alipay.',
        steps: [
          'Sign up or log in at tokenshubs.com/login.',
          'Top up on the Recharge page — USDT (TRC20), WeChat and Alipay accepted.',
          'Open the API keys page, press “New key”, and copy the string starting with sk-TH-.',
        ],
        keyHint: 'Starts with sk-TH-…',
      },
    },
    faq: {
      heading: 'FAQ',
      items: [
        {
          q: 'Do I have to type commands?',
          a: 'No. AiBOX is all buttons and clicks: pick OpenClaw, follow the prompts, paste your key when asked. You never open a terminal.',
        },
        {
          q: 'Is OpenClaw free?',
          a: 'OpenClaw itself is free and open source — you can also install it yourself. Installing it through AiBOX still needs an AiBOX activation code, because the code is what unlocks the installer.',
        },
        {
          q: 'Where is my API key stored?',
          a: 'In OpenClaw’s own config file on your own computer (~/.config/openclaw/openclaw.json5). It never passes through us — we run no server that could see it.',
        },
        {
          q: 'My Node.js is too old — will AiBOX change my system?',
          a: 'AiBOX installs a fresh supported Node version next to yours. The Node you already have is left untouched.',
        },
        {
          q: 'Does it work on macOS?',
          a: 'OpenClaw itself runs on Windows and macOS, and so does AiBOX. Pick your platform on the download page — the macOS file needs macOS 12 or newer.',
          link: { href: '/download/', label: 'Go to the download page' },
        },
        {
          q: 'Windows says “unknown publisher” — is that bad?',
          a: 'That is SmartScreen doing its job for unsigned apps: Windows has simply not seen this file before. Four clicks get you past it.',
          link: { href: '/guides/smartscreen/', label: 'Open the SmartScreen guide' },
        },
      ],
    },
    changelog: {
      heading: 'Versions & updates',
      versionH: 'Current version',
      updatedH: 'Registry data updated',
      upstreamH: 'Upstream projects',
      dailyNote: 'Version and checksums are re-verified by our probe CI every 6 hours — when the upstream releases something new, this page updates with it.',
      releases: 'Upstream releases',
      unknown: 'unavailable',
    },
    feedback: {
      heading: 'Something wrong?',
      body: 'A broken step, an error message, a typo — use the feedback page or email and a human reads it.',
      cta: 'Open the feedback page',
    },
  },

  collections: {
    coding: {
      title: 'AI coding tools',
      lede: 'Seven ways to let an AI write code with you — pick the one that matches where you work.',
      sourceNote: 'Every tool below is installed by AiBOX with a verified download, on Windows and macOS.',
      pickTitle: 'Which one should I pick?',
      viewGuide: 'Read the guide',
      backToCatalog: 'Back to the full catalog',
      groups: [
        {
          title: 'Plugins for your existing editor',
          note: 'You keep your IDE; the AI joins you there.',
          items: {
            cline: {
              when: 'You live in VS Code and want a careful agent',
              detail: 'Edits files, runs commands and browses the web — but asks before every step.',
            },
            continue: {
              when: 'You want autocomplete and chat side by side',
              detail: 'VS Code and JetBrains plugin: chat-driven edits, autocomplete, multi-file changes.',
            },
          },
        },
        {
          title: 'Terminal and editor of their own',
          note: 'These bring their own workspace instead of plugging into yours.',
          items: {
            aider: {
              when: 'You live in the terminal and in git',
              detail: 'Pair programs in your shell and commits as it goes — works with any major model.',
            },
            zed: {
              when: 'You want a fast editor with AI built in',
              detail: 'Native Rust editor that starts instantly, with an agent panel and plug-in external agents.',
            },
            codex: {
              when: 'You want OpenAI’s coding agent',
              detail: 'One self-contained executable: hand it a task and it edits code and runs commands.',
            },
            opencode: {
              when: 'You want a desktop app and a terminal TUI',
              detail: 'MIT-licensed, works with OpenRouter, Anthropic or a local model.',
            },
            pi: {
              when: 'You want an agent toolkit you can shape yourself',
              detail: 'Unified model API, agent loop, TUI and coding CLI — self-contained, no Node needed.',
            },
          },
        },
      ],
      ctaH: 'Want one installed?',
      cta: 'Download AiBOX',
    },
    chatClients: {
      title: 'Chat with AI — pick your client',
      lede: 'Six chat clients that behave nothing alike. Pick by what you actually want to do with them.',
      sourceNote: 'Every tool below is installed by AiBOX with a verified download, on Windows and macOS.',
      pickTitle: 'Which one should I pick?',
      viewGuide: 'Read the guide',
      backToCatalog: 'Back to the full catalog',
      groups: [
        {
          title: 'Everyday chat',
          note: 'Straightforward chat windows — switch between model providers freely.',
          items: {
            chatbox: {
              when: 'You want a small, clean chat window',
              detail: 'Lightweight and simple: bring your own key, and your conversations stay on your machine.',
            },
            'cherry-studio': {
              when: 'You want a polished desktop workspace',
              detail: 'Chat, coding help and translation in one app, with many providers connected at once.',
            },
          },
        },
        {
          title: 'Full workspaces',
          note: 'More than chatting: your own documents, several agents at once, memory and MCP tools.',
          items: {
            lobechat: {
              when: 'You want the most features in one client',
              detail: 'Five cloud providers plus local Ollama, with multi-agent chats, memory and MCP tools.',
            },
            jan: {
              when: 'You want it to keep working offline',
              detail: 'Offline-first workspace: chats, documents and assistants all stay on your machine.',
            },
            'anything-llm': {
              when: 'You want to ask questions about your own files',
              detail: 'Drop documents in and they become a private knowledge base — answers cite their sources.',
            },
          },
        },
        {
          title: 'Roleplay',
          note: 'Character-driven chat — a different job from "ask a question, get an answer".',
          items: {
            sillytavern: {
              when: 'You want character-driven stories',
              detail: 'Runs locally in your browser. Needs Git and Node.js 18+ installed first — the one setup step here.',
            },
          },
        },
      ],
      ctaH: 'Want one installed?',
      cta: 'Download AiBOX',
    },
    localModels: {
      title: 'Run AI models on your own computer',
      lede: 'No API key, no monthly bill, no data leaving your machine — pick a runner, then a client that talks to it.',
      sourceNote: 'Every tool below is installed by AiBOX with a verified download, on Windows and macOS.',
      pickTitle: 'How it fits together',
      viewGuide: 'Read the guide',
      backToCatalog: 'Back to the full catalog',
      groups: [
        {
          title: 'Step 1 — the engine that runs the model',
          note: 'Install one of these first. It downloads model weights and serves them on your machine.',
          items: {
            ollama: {
              when: 'You want the easiest path, and the most model choices',
              detail: 'One command runs thousands of open models (Llama, Qwen, Gemma…). Also the base for image and video tools.',
            },
            gpt4all: {
              when: 'You want a desktop app with a friendly UI',
              detail: 'Nomic’s offline app: chat and build local document libraries, no API calls at all.',
            },
            llamafile: {
              when: 'You want the smallest possible footprint',
              detail: 'Mozilla’s single-file runner: one executable plus a GGUF file is a whole chat server.',
            },
          },
        },
        {
          title: 'Step 2 — clients that connect to it',
          note: 'These talk to a local engine (Ollama) instead of a paid cloud API.',
          items: {
            chatbox: {
              when: 'You want a clean chat window',
              detail: 'Desktop chat client that connects to your local Ollama models as well as cloud providers.',
            },
            'cherry-studio': {
              when: 'You want many providers in one place',
              detail: 'Multi-model desktop client — cloud APIs and your own local models, side by side.',
            },
            lobechat: {
              when: 'You want a self-hosted web chat',
              detail: 'Open-source chat UI you can run on your own machine or a server.',
            },
          },
        },
      ],
      ctaH: 'Want one installed?',
      cta: 'Download AiBOX',
    },
  },

  landing: {
    hero: {
      eyebrow: 'App guide',
      cta: 'Download AiBOX',
      jumpReq: 'System requirements',
      jumpGuide: 'Install guide',
      back: 'Back to catalog',
      iconNote: 'icon from the registry',
    },
    requirements: {
      heading: 'System requirements',
      nodeH: 'Node.js versions',
      bundledH: 'No extra runtime needed',
      bundled: 'This app ships with everything it needs — no Node.js, Python or other runtimes to install.',
      rec: 'Recommended',
      ok: 'Supported',
      bad: 'Not supported',
      nodeNote: 'Yours missing or too old? AiBOX installs a supported Node.js next to it and leaves the one you already have untouched.',
      osH: 'Platforms',
      dataH: 'Config & data',
      configH: 'Configuration file',
      dataNote: 'Everything stays on your own machine — nothing is uploaded. To uninstall, delete these folders.',
      updatedH: 'Registry data updated',
      placeholder: 'placeholder · registry unavailable',
    },
    install: {
      heading: 'Install in three steps',
      steps: [
        {
          t: 'Install AiBOX',
          d: 'One portable file for Windows and macOS. Double-click it and it runs — no installer, no administrator rights. The first launch asks for one activation code: one code unlocks one machine, and you can request it from the feedback page.',
          cta: 'Go to download',
        },
        {
          t: 'Pick {name}',
          d: 'Open the AiBOX app catalog, find {name} and press Install. AiBOX checks what your machine already has and installs only what is missing.',
          cta: '',
        },
        {
          t: 'Follow the wizard',
          d: 'AiBOX checks the download. If the desktop wizard offers configuration for your app, system and provider, review and confirm it there. For manual setup, follow the guide and enter any credentials in the app. Test the connection in the app when finished.',
          cta: '',
        },
      ],
      done: 'Installed until it works.',
      manual: 'Prefer to do it by hand? The full written guide is right below.',
      manualCta: 'Read the guide',
    },
    guide: {
      heading: 'Install guide',
      lede: 'The same steps in written form — follow along at your own pace.',
      empty: 'The written guide for this app is still being prepared. The three steps above already get you running.',
    },
    providers: {
      heading: 'Model / API key setup',
      lede: 'Review the available providers here. Use the desktop wizard when it offers configuration for your setup, or follow the app guide to configure it locally.',
      local: 'Local model — no API key needed.',
      oauth: 'Sign in with your account instead — no key to copy.',
      apiKey: 'You need an API key from the provider.',
      getKey: 'Get a key',
      sharedWith: 'The same key works for {count} other apps here.',
      writtenTo: 'Configuration path from the catalog',
      /** TokensHubs 卡片说明（支持 openrouter 的应用在卡片区头部插卡；en/zh 成对） */
      tokensHubsDesc: 'OpenAI- and Anthropic-compatible API — one key for 49 models, pay-per-use credits.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude subscription',
        ollama: 'Ollama (local)',
        'openai-compatible': 'Any OpenAI-compatible endpoint',
        'nous-portal': 'Nous Portal',
        custom: 'Custom endpoint',
      },
    },
    faq: {
      heading: 'Common questions',
      items: [
        {
          q: 'Which platforms does {name} run on?',
          a: 'Runs on {platforms} — install it with AiBOX on any of them.',
        },
        {
          q: 'How hard is {name} to install?',
          a: 'Difficulty {difficulty} out of 5. AiBOX does the download and setup; your part is clicking through the wizard and pasting a key if the app needs one.',
        },
        {
          q: 'Where does {name} keep my data?',
          a: 'Everything stays on your own machine: {dataPaths}. To uninstall, delete these — nothing is ever uploaded.',
        },
        {
          q: 'Something not working?',
          a: 'An outdated step, an error you do not understand, a typo — tell us and we will fix this page.',
          link: { href: '/feedback/', label: 'Report a problem' },
        },
      ],
    },
    changelog: {
      heading: 'Version & updates',
      versionH: 'Current version',
      updatedH: 'Registry data updated',
      upstreamH: 'Upstream projects',
      dailyNote: 'Version numbers are re-checked by our probe every 6 hours — when upstream ships a new release, this page follows.',
      /** 实时版本：浏览器端复查到更新的版本号时显示的小字 */
      liveNew: 'newer version · just checked',
      /** 实时版本：构建戳 + 浏览器复查说明（{stamp} 由页面注入） */
      liveNote: 'Page data built {stamp}; opening this page re-checks the latest version in your browser.',
      unknown: 'unavailable',
    },
    feedback: {
      heading: 'Questions or problems?',
      body: 'A wrong step, a confusing error, a typo — use the feedback page or email and someone will look.',
      cta: 'Open the feedback page',
    },
  },

  giveaway: {
    title: 'Free activation code drop',
    lede: 'Every drop releases a batch of activation codes. Pass the quick human check, tap Claim, and the code is yours alone to copy into AiBOX.',
    status: {
      loading: 'Checking the drop…',
      none: 'No drop is running right now. Check back soon.',
      scheduled: 'Next drop starts in',
      active: 'Drop is live — first come, first served',
      paused: 'Drop paused — please check back soon',
      ended: 'This drop has ended',
      soldOut: 'All codes for this drop are gone',
      unavailable: 'The drop service is temporarily unavailable. Refresh in a moment.',
      turnstileMissing: 'Human verification is not configured yet, so claiming is temporarily closed.',
      turnstileLoading: 'Loading human verification…',
    },
    labels: {
      masked: 'The code appears only after you win — nobody else can see it',
      maskedHint: 'One tap claims one code. First come, first served.',
      remaining: 'Up for grabs',
      claimed: 'Claimed',
      activated: 'Redeemed so far',
      unit: 'codes',
      dailyRule: '{{daily}} codes per day · {{days}} day(s)',
      nextDrop: 'Next batch: {{time}}',
      startsAt: 'First drop: {{time}}',
      latestClaimed: 'Latest code: claimed — waiting for activation in AiBOX',
      latestActivated: 'Latest code: redeemed ✓',
      latestNone: 'No code claimed yet — be the first',
      verified: 'Verified',
      verifying: 'Verifying…',
      turnstileHint: 'Quick human check keeps bots away. It takes a second.',
      beforeStart: 'The drop has not opened yet. The countdown is running.',
      liveNow: 'Live now — tap to claim',
      waitNext: 'Next batch in',
    },
    timezones: {
      label: 'Time zone',
      hint: 'All times on this page are shown in your selected time zone (UTC by default). Tap a zone above to switch.',
      utc: 'UTC',
      beijing: 'Beijing',
      tokyo: 'Tokyo',
      london: 'London',
      berlin: 'Berlin',
      newYork: 'New York',
      losAngeles: 'Los Angeles',
      sydney: 'Sydney',
    },
    claim: {
      badge: 'You got it!',
      button: 'Claim a code',
      busy: 'Claiming…',
      codeLabel: 'Your activation code',
      codeHint: 'Shown only to you and only on this screen. Copy it now — leaving or refreshing this page will not show it again.',
      copy: 'Copy code',
      copied: 'Copied',
      stepsH: 'Activate in three steps',
      steps: [
        'Open AiBOX → Settings → Activation.',
        'Paste this 8-character code into the activation box.',
        'Press Activate. This machine is now unlocked; keep the code safe for future restores.',
      ],
      warning: 'Do not share this code. One code unlocks one machine — if someone else uses it first, it will not work for you.',
    },
    errors: {
      'turnstile-failed': 'Human verification did not pass. Complete the check and try again.',
      'rate-limited': 'Too many tries from your network. Please wait {{minutes}} minute(s) and try again.',
      'session-required': 'Your page session expired. Refresh the page and verify again.',
      'already-claimed': 'You have already claimed a code in this drop. Leave the next one for someone else!',
      'ip-limit': 'This network has reached its claim limit for this drop.',
      'daily-empty': 'Today’s batch has just been claimed. Come back at the next release time.',
      'sold-out': 'All codes in this drop have been claimed.',
      'not-started': 'The drop has not started yet.',
      paused: 'The drop is paused right now.',
      ended: 'This drop has ended.',
      'no-campaign': 'No drop is running right now.',
      'bad-request': 'That did not go through. Refresh the page and try again.',
      unavailable: 'The drop service is temporarily unavailable. Please try again shortly.',
      generic: 'Something went wrong. Refresh the page and try again.',
    },
    rulesH: 'How the drop works',
    rules: [
      'Each day’s batch is released at the scheduled time (shown in your selected time zone; UTC by default). Unclaimed codes stay available until taken.',
      'Pass the human check, then tap Claim. Only the person who claims sees the code.',
      'One code unlocks one machine — enter it in AiBOX → Settings → Activation.',
      'Codes are ordinary AiBOX activation codes in their own batch; normal purchased or issued codes are unaffected.',
    ],
    footerNote: 'One code unlocks one machine. Codes are ordinary AiBOX activation codes and do not affect purchased codes. Times on this page are shown in your selected time zone (UTC by default).',
    back: 'Back to home',
  },

  chrome: {
    skip: 'Skip to content',
  },
};

/** en 基线的结构；其它语种是它的「按顶层分组可选」版本。 */
export type PagesDict = typeof en;

/** 深度可选：函数原样、数组整体替换（半个数组的中英混排比整段英文更糟）。 */
type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/**
 * 单个语种的内容页译文（可以只翻其中几组）。
 *
 * 关键取舍：合并粒度是**顶层分组**（download / faq / apps / landing / openclaw …），
 * 不是一个键一个键地回落 —— 同一个页面里「按钮是德语、正文是英文」比整页英文更难看。
 * 所以一组要么整组翻完，要么整组不翻。
 */
export type PagesPartial = DeepPartial<PagesDict>;

const zh: PagesDict = {
  download: {
    title: '下载 AiBOX',
    lede: '一个文件，双击就用——不用安装、不要管理员权限、不改你的系统。首次打开需要一组激活码：一组码解锁一台电脑，可在反馈页申请。',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 位 · 绿色免安装',
      cta: '下载 Windows 版',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · 免安装',
      cta: '下载 macOS 版',
      help: 'macOS 打不开？看 Gatekeeper 指引',
    },
    release: {
      heading: '当前版本',
      version: '版本',
      file: '文件',
      size: '大小',
      sha: 'SHA-256',
      published: '发布于',
      copy: '复制',
      copied: '已复制',
      checking: '正在获取最新版本…',
      live: '实时 · GitHub API',
      cached: '缓存 · 5 分钟',
      snapshot: '构建时快照',
      unavailable: '暂时拿不到版本详情——上面的下载按钮照常可用。',
      allReleases: 'GitHub 上的全部版本',
      shaNote: '和你下载的文件比对，必须完全一致——不一致就别运行。',
    },
    gatekeeper: {
      heading: 'macOS 提示打不开应用？',
      body: '这是 Gatekeeper 在检查尚未经过 Apple 公证的应用。几步点击就能打开，不需要输命令。',
      cta: '看图文步骤',
    },
    smartscreen: {
      heading: 'Windows 提示「未知发布者」？',
      body: '第一次运行网上下载的文件，Windows 会请你再确认一次。这不是说 AiBOX 有病毒。四下点击就能过。',
      cta: '看图文步骤',
    },
    integrity: {
      heading: '怎么确认文件是真的',
      body: '每个发布文件都有公开的 SHA-256 校验值，就在本页上方。AiBOX 安装前也会自动核对每一次下载。',
    },
    sources: {
      heading: '三个下载源，任选其一',
      lede: '三处提供的是同一个文件、同一个 SHA-256。优先用 GitHub；如果访问慢或打不开，换另外两个。',
      default: '默认',
      github: 'GitHub',
      githubNote: '默认渠道：来自我们公开的 GitHub Releases 页面。',
      zenodo: 'Zenodo',
      zenodoNote: '开放科学归档平台，提供永久 DOI 备份。',
      official: 'aibox.im',
      officialNote: '本站服务器上的备用副本。',
    },
  },

  faq: {
    title: '常见问题',
    lede: '人话回答，没有术语。',
    items: [
      {
        q: '要会写命令行吗？',
        a: '不用。全程就是按钮和点击：选一个应用、照提示走、要 key 的时候粘贴进去。你不需要打开终端。',
      },
      {
        q: '安全吗？会不会偷我的 key？',
        a: '你的 key 只写进你自己电脑上那个应用自己的配置文件里，之后是应用直接跟服务商通信。AiBOX 从不上传它，也不需要它——就算想看也看不到。下载本身可核验：每个发布包都公布 SHA-256 校验值，AiBOX 装任何东西之前都会核对。',
      },
      {
        q: '需要管理员权限吗？',
        a: '不需要。AiBOX 是绿色便携版：不装进系统、不写注册表、不弹管理员。它只写自己的数据文件夹和它帮你装的应用。',
      },
      {
        q: '怎么卸载？',
        a: '把 AiBOX 那个文件删掉，就是卸载完了。它记笔记的小数据文件夹也可以一并删。装好的应用在各自应用里卸载。',
        link: { href: '/feedback/', label: '出问题了？告诉我们' },
      },
      {
        q: '我的 key 存在哪里？',
        a: '存在目标应用自己的配置文件里，在你自己的用户文件夹下。你随时可以打开、改、删。AiBOX 绝不上传它。',
      },
      {
        q: '下载很慢 / 装到一半报网络错误',
        a: '通常是网络可达性问题。有一份两分钟能走完的自查清单，多数情况照做就好。',
        link: { href: '/guides/network-selfcheck/', label: '打开网络自查' },
      },
      {
        q: 'Windows 弹「未知发布者」，要紧吗？',
        a: '那是 SmartScreen 对没签名程序的常规动作：Windows 没见过这个文件而已。四下点过去，校验值能证明文件是我们发的。',
        link: { href: '/guides/smartscreen/', label: '打开 SmartScreen 图文教程' },
      },
      {
        q: 'Mac 提示「无法验证开发者」，还能打开吗？',
        a: '能。这是 Gatekeeper 在检查还没在 Apple 公证过的应用。到「应用程序」里右键选「打开」、确认一次；还是被拦就去系统设置 → 隐私与安全性底部点「仍要打开」。之后不会再问。',
        link: { href: '/guides/gatekeeper/', label: '打开 Gatekeeper 图文教程' },
      },
      {
        q: '支持 macOS 吗？',
        a: '支持。macOS 版已经能用：macOS 12 以上，Intel 和苹果芯片都能装，同样是绿色免安装——下载后拖进「应用程序」就能用。',
        link: { href: '/download/', label: '去下载页' },
      },
      {
        q: '收费吗？',
        a: '下载免费，但要在一台机器上安装使用需要一组激活码（一组码解锁一台设备，可通过反馈页申请）。不收订阅费、也没有要续期的东西：你只付自己那家模型服务商的 key 钱，走本地 Ollama 则一分不花。',
      },
      {
        q: '同一组码能用在第二台电脑上吗？',
        a: '一组码解锁一台机器。换新电脑时，从反馈页联系我们，我们把码给你迁过去——不用为自己再买一组。',
        link: { href: '/feedback/', label: '联系我们迁移' },
      },
      {
        q: '手机里的文件怎么传到电脑上？',
        a: '在 AiBOX 里打开「设置 › 手机」（0.1.69 及以后版本），会出现一个二维码。用手机相机扫码，在手机浏览器里打开 cryptokey.im，两台设备就在你自己的 Wi-Fi 内配对了——文件从手机直接进电脑，不会上传到我们这里。',
      },
      {
        q: '出问题了怎么办？',
        a: '出错时，直接在报错界面点「一键上报」：发什么先摊给你看，敏感信息已经抹掉。也可以导出诊断文件再发邮件——这些都有人看。',
        link: { href: '/feedback/', label: '反馈方式' },
      },
    ],
  },

  about: {
    title: '关于 AiBOX',
    lede: 'AiBOX（智能盒子）——给只想「装好能用」的人做的桌面 AI 工具安装助手；在应用真的能用之前，它不会说「装完了」。',
    blocks: [
      {
        h: '它是什么',
        p: '一个 Windows 和 macOS 都能跑的小巧绿色程序。你从目录里挑一个应用，AiBOX 先读你的机器，按序把缺的东西装好、把你的 key 写进应用里，再真的发一次请求，验证它能回话。挡路的东西它来清——全程人话，一步一步。',
      },
      {
        h: '它现在能做什么',
        p: '从目录安装 40+ 个桌面 AI 应用，每个版本的安装包与校验值都核过。一组激活码解锁一台机器：不注册账号、不收订阅费，也没有要续期的东西。消息中心收公告与支持说明；手机和电脑可在同一个 Wi-Fi 内直接互传文件；出错一键上报。还有自己的更新通道，不会因为某个下载源慢就卡在旧版本上。',
      },
      {
        h: '它不是什么',
        p: 'AiBOX 不是商店、不是云服务、也不是聊天软件。它是个工具箱：把你的工具装好、能用，然后就退到一边。',
      },
      {
        h: '独立项目',
        p: 'Aibox 是独立社区项目，与所列应用官方无隶属关系。它们的名字与商标归各自所有者所有，我们只是负责把它们装好。',
      },
      {
        h: '源码与核验',
        p: 'AiBOX 安装器的源代码不再公开。仍然公开的是核验下载所需的东西：应用目录数据与网站源码（aibox-registry、aibox-site），以及每个发布包的 SHA-256 校验值——下载页可查，客户端安装前也会自动核对。',
      },
    ],
    contactH: '联系方式',
    contact: '咨询、合作、媒体：hi@aibox.im。报 bug 最快用客户端里的「一键上报」，或者写邮件到同一个地址。',
    github: 'GitHub 组织',
  },

  privacy: {
    title: '隐私说明',
    lede: '不需要账号、不设追踪 Cookie、不给你画像——你的 API key 也从不离开你的电脑。',
    blocks: [
      {
        h: '这个网站',
        p: '页面由 Cloudflare 托管。我们不设置追踪 Cookie 或持久访客标识。下载按钮直达由 Cloudflare Pages 从 aibox.im 提供的文件——不经过第三方跳转，也就没人能借跳转记录你。Cloudflare 可能为运维和安全处理标准请求日志。',
      },
      {
        h: '你的 API key',
        a: '',
        p: 'key 只写进你自己电脑上目标应用的配置文件里，不会传到我们这里——我们没有任何能收到它的服务，也不想要。',
      },
      {
        h: '下载页',
        p: '下载页的版本号与校验值来自发布时烧进页面的快照，每次部署前由我们的 CI 重新核对——你的浏览器不会为此去请求 GitHub。应用页可能通过我们一个小中转，到公开的 aibox-registry 复查有没有更新的版本；缓存几分钟，不记录谁问过。',
      },
      {
        h: '日志与诊断',
        p: '应用日志留在你机器上。出错时，「一键上报」按钮发的是你自己选择发的报告；导出诊断同理——写出来或发出去之前，敏感信息就已经抹掉。我们不会自动收任何东西。',
      },
      {
        h: '实话实说的边界',
        p: 'Cloudflare 会为自己的运维与安全保留标准服务器日志（IP、请求页面）。我们不用它们做用户画像，也不拿去给广告商。若有变化，先改这一页。',
      },
    ],
    contactH: '对本页有疑问',
    contact: '发邮件到 hi@aibox.im——我们用人话回复。',
  },

  docs: {
    title: 'AiBOX 使用教程',
    description: '激活一次、挑一个应用、让 AiBOX 下载并校验它，然后直接用起来。每个应用的教程都在这里。',
    stepsTitle: '四步就好',
    step1: '打开 AiBOX，填入激活码。一组码解锁一台机器——可在反馈页申请。',
    step2: '在列表里挑一个你需要的应用。',
    step3: '点「开始安装」。AiBOX 会把安装包下载下来、核对它确实是完整的那个文件，再按正确顺序补齐缺的东西。',
    step4: '打开装好的应用，照着它自己的引导做一次设置——key 已经写在它该在的位置了。',
    appsTitle: '各应用教程',
    appsDesc: '每个应用都有单独的页面，写着一步步怎么用。',
    guidesTitle: '常见问题',
    guideGatekeeper: 'macOS 提示「无法打开」怎么办',
    guideSmartscreen: 'Windows 提示「未知发布者」怎么办',
    guideNetwork: '下载很慢或失败，先检查网络',
    downloadCta: '下载 AiBOX',
    catalogCta: '浏览全部应用',
    feedbackCta: '反馈问题',
  },

  feedback: {
    title: '反馈',
    lede: '遇到 bug，或者装不上？挑下面最快的渠道。',
    channels: [
      {
        h: '安装器问题',
        p: '闪退、报错看不懂、某个应用死活装不上：在报错界面点「一键上报」（发什么先摊给你看，敏感信息已经抹掉），或者发邮件到 hi@aibox.im，写清你在做什么、看到了什么。',
        cta: '发邮件到 hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: '这个网站',
        p: '链接坏了、教程不对、错别字：发邮件到 hi@aibox.im，说清是哪一页。',
        cta: '发邮件到 hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: '邮件',
        p: '其他任何事——咨询、合作、媒体——发邮件，有人看。',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: '小提示：让 AiBOX 自己把问题发出来',
    diag: '出错时，那个报错界面现在有「一键上报」按钮：发之前会把要发的全文摊给你看，敏感内容已经抹掉，平时不会自动发。想手动导出诊断文件再发邮件，也照样可以。',
  },

  smartscreen: {
    title: 'Windows SmartScreen 警告怎么办',
    lede: '第一次运行下载的文件都会弹这个。它不是说 AiBOX 有病毒。四下点击就能过。',
    intro: '什么时候会出现？',
    introBody: '只在你第一次运行从网上下载的文件时出现。Windows 没见过这个文件，所以请你再确认一次。',
    stepsH: '四步',
    steps: [
      { t: '点「更多信息」', d: '蓝色的「Windows 已保护你的电脑」把按钮藏起来了，点「更多信息」就露出来。' },
      { t: '点「仍要运行」', d: '它在对话框底部，旁边是「不运行」——我们要的是「仍要运行」。' },
      { t: '若询问，点「是」', d: '可能会弹用户账户控制框，点「是」确认。' },
      { t: '进去了', d: 'AiBOX 打开。这个文件不会再弹第二次。' },
    ],
    shaH: '怎么确认文件是真的',
    shaBody:
      '每个发布文件都有 SHA-256 校验值，写在下载页上。和你下载的文件比对——不一致就别运行。AiBOX 安装前也会自动校验每一次下载。',
    shaCta: '打开下载页',
    noteH: '为什么会有这个提示？',
    noteBody:
      'AiBOX 目前是免签名便携版——代码签名证书要花钱，我们宁可把钱花在工具本身。等用的人多了，买上证书这个提示就没了。在那之前，上面的校验值就是凭据。',
    safetyH: '一条铁律',
    safetyBody: '任何时候都别把 key 发给任何人。AiBOX 只在你自己的电脑上把它写进应用的配置文件。',
    back: '回首页',
  },

  gatekeeper: {
    title: 'macOS 提示无法验证开发者',
    lede: '第一次在 Mac 上打开 AiBOX，会被 macOS 拦下。这不是说它有病毒。四步就能进。',
    intro: '什么时候会出现？',
    introBody: '只在你第一次打开下载的应用时出现。macOS 没见过这个开发者，所以请你再确认一次。',
    stepsH: '四步',
    steps: [
      {
        t: '在「应用程序」里右键点 AiBOX',
        d: '打开访达 → 应用程序，找到 AiBOX，按住 Control 点（或双指点）选「打开」。直接双击只会打不开。',
      },
      { t: '弹窗里点「打开」', d: '提示「无法验证开发者」。点「打开」——这个按钮只有右键时才会出现。' },
      {
        t: '还是被拦？放行一次',
        d: '系统设置 → 隐私与安全性 → 拉到最底部 →「仍要打开」，再确认一次同样的弹窗。',
      },
      { t: '进去了', d: 'AiBOX 打开。这个应用 macOS 不会再问第二次。' },
    ],
    shaH: '怎么确认文件是真的',
    shaBody:
      '每个发布文件都有 SHA-256 校验值，写在下载页上。和你下载的文件比对——不一致就别运行。',
    shaCta: '打开下载页',
    noteH: '为什么会有这个提示？',
    noteBody:
      'macOS 版目前是 ad-hoc 签名——能跑，但不是 Apple 开发者证书签的。做 Apple 公证每年要 $99，我们还没花这笔钱，所以 macOS 查不到是谁做的。以后可能会做公证，到那时这个弹窗就没了。在那之前，上面的校验值就是凭据。',
    safetyH: '一条铁律',
    safetyBody: '任何时候都别把 key 发给任何人。AiBOX 只在你自己的电脑上把它写进应用的配置文件。',
    back: '回首页',
  },

  netcheck: {
    title: '网络自查',
    lede: '下载很慢，或者装到一半报网络错误？照单子走一遍，两分钟，多数情况就好了。',
    stepsH: '从上往下走',
    steps: [
      { t: '网还通吗？', d: '浏览器随便开个网页。打不开就先修网络——这份清单救不了断网。' },
      { t: '下载地址能打开吗？', d: 'AiBOX 本体从 aibox.im 取，应用包由目录里的各自来源提供（不少在 GitHub）。aibox.im 或 github.com 打不开，下载就过不去。' },
      { t: '换个网络试试', d: '切到手机热点一分钟。热点上行就是你原来的网络（或它的代理/VPN）有问题。' },
      { t: '让 AiBOX 换源', d: 'AiBOX 会依次尝试多个下载镜像，切换时会告诉你。一个源挂了它自己换下一个——让它跑完就行。' },
      { t: '还不行？导出诊断', d: 'AiBOX 能生成一份抹掉敏感信息的报告，写清你机器上看到了什么。随客户端的一键上报发送，或发到 hi@aibox.im——我们看真实数字，不猜。' },
    ],
    faqLinkH: '还有问题',
    faqLink: '常见问题里有 key、卸载、SmartScreen 这些。',
    faqCta: '打开常见问题',
    feedbackCta: '反馈问题',
    back: '回首页',
  },

  apps: {
    title: '应用目录',
    lede: 'AiBOX 能帮你装的都在这：难度、平台、状态一眼看清。',
    sourceLive: '实时 · 来自 registry',
    sourceFallback: '占位 · registry 暂不可用',
    sourceNote: '数据来自 GitHub 公开仓库 aibox-registry，每日校验。',
    empty: '暂无已发布应用——registry 还在填充中。',
    viewGuide: '查看教程',
    categories: {
      coding: '编程助手',
      chat: '聊天客户端',
      'local-llm': '本地模型',
      'local-server': '本地服务',
      audio: '语音音频',
      video: '视频',
      'image-tool': '图像工具',
      notes: '会议笔记',
      translate: '翻译',
      knowledge: '知识 / 笔记',
      media: '影音 / 创作',
      agent: '智能体 / 网关',
      devtool: '开发工具',
      automation: '自动化',
      productivity: '效率办公',
      utility: '实用工具',
      other: '其它',
    },
    searchPlaceholder: '搜索应用——名称或分类…',
    noMatches: '没有匹配的应用——换个词试试，或清空搜索。',
    clear: '清空',
    ctaH: '想装一个？',
    cta: '下载 AiBOX',
  },

  openclaw: {
    hero: {
      eyebrow: '应用教程',
      lede: 'OpenClaw 把大模型接进你的聊天软件——Telegram、WhatsApp 等都行。AiBOX 负责装好它、填好 key。',
      cta: '下载 AiBOX',
      jumpReq: '系统要求',
      jumpConfig: '配置 key',
      back: '返回应用目录',
      alt: 'OpenClaw 龙虾标志',
    },
    requirements: {
      heading: '系统要求',
      nodeH: 'Node.js（OpenClaw 的运行引擎）',
      rec: '推荐',
      ok: '可用',
      bad: 'OpenClaw 官方不支持',
      nodeNote: '你的 Node 版本太旧？不用自己折腾——AiBOX 会帮你另装一份新的，你现有的一个都不动。',
      osH: '系统平台',
      placeholder: '占位 · registry 暂不可用',
    },
    install: {
      heading: '安装只要三步',
      steps: [
        { t: '装上 AiBOX', d: 'Windows 和 macOS 各一个便携文件，双击就跑——没有安装器，也不弹管理员权限。第一次打开要填一组激活码：一组码解锁一台机器，可在反馈页申请。', cta: '去下载页' },
        { t: '选 OpenClaw', d: 'AiBOX 先看你电脑上已经有什么，缺什么按顺序自动补什么。', cta: '' },
        { t: '跟着向导点', d: '它会帮你填好 key、写好配置文件，再真实发一条消息验证能用。你只管点。', cta: '' },
      ],
      done: '装到能用为止',
    },
    config: {
      heading: 'API key 配置（{count} 条路径）',
      lede: 'API key（一串密码，证明请求确实来自你）是 OpenClaw 跟大模型服务商对话的凭证。挑一条适合你的路走。',
      autoNote: '用 AiBOX 装完会自动帮你写好这一步——这一页是给想手动配置的人。',
      safetyH: 'key 安全三条',
      safety: [
        '任何时候别把 key 发给任何人——客服永远不会需要它。',
        '截图、发消息前先把 key 打码。',
        '泄露了就去服务商后台吊销，再开一个新的。',
      ],
      writeH: '写到哪',
      writeNote: 'OpenClaw 自己的配置文件，在你自己的用户文件夹里。AiBOX 写入前会先备份，你已有的设置会保留。',
      getKeyH: '去哪弄 key',
      sharedWith: '同一个 key 在这里还能用于另外 {count} 个应用。',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: '推荐',
          rebate: '联盟披露：通过我们的链接注册，我们可能获得返佣——你付的钱不会因此变多。',
          why: '一个 key 通吃所有模型，支持人民币卡，新手默认推荐。',
          steps: ['打开 openrouter.ai/keys 并登录。', '充一小笔钱——支持人民币卡。', '点「Create Key」，复制它给你的那串字符。'],
          keyHint: '开头是 sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic（Claude）',
          tag: '',
          rebate: '',
          why: 'Claude 官方 API，厂商直连最稳。',
          steps: ['打开 console.anthropic.com 注册或登录。', '在 Settings → Billing 里充一点钱。', '打开 Settings → Keys，点「Create Key」。'],
          keyHint: '开头是 sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'GPT 官方 API。',
          steps: ['打开 platform.openai.com 注册或登录。', '充一点钱——需要一张支付卡。', '打开 API keys，点「Create new secret key」。'],
          keyHint: '开头是 sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: '有 Google 账号就行，还有免费额度可以先试。',
          steps: ['打开 aistudio.google.com，用 Google 账号登录。', '点「Create API key」。', '复制它给你的那串字符。'],
          keyHint: '开头是 AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude 订阅复用',
          tag: '',
          rebate: '',
          why: '已经在付 Claude 订阅费？直接登录复用，不用另买 key。',
          steps: ['在向导里选「Claude 登录」这条路。', '用你的 Claude 账号登录并点同意。', '完事——用的是你订阅里的额度，一分钱不多花。'],
          keyHint: '不用 key，登录就行',
          note: '',
        },
        {
          id: 'ollama',
          name: '本地 Ollama',
          tag: '',
          rebate: '',
          why: '完全免费、离线跑在你自己电脑上。需要 8GB+ 内存，模型下载要等一会。',
          steps: ['去 ollama.com/download 装 Ollama。', '下载一个小模型（向导会推荐）。', '让 OpenClaw 指向本机地址 http://127.0.0.1:11434。'],
          keyHint: '不需要 key',
          note: 'AiBOX 暂未支持这条路，先手动配置。',
        },
      ],
      /** TokensHubs 路径卡（产品拍板）：en/zh 成对，openclaw 页「去哪弄 key」区插卡用 */
      tokensHubsPath: {
        tag: '推荐',
        why: 'OpenAI 与 Anthropic 双兼容的中继平台，一个 key 通吃 49 个模型（Claude/GPT/Gemini 等），按量计费，支持人民币充值。',
        steps: [
          '打开 tokenshubs.com/login 注册或登录。',
          '到 Recharge 页充值——支持 USDT(TRC20)、微信、支付宝。',
          '到 API keys 页点「New key」，复制以 sk-TH- 开头的那串字符。',
        ],
        keyHint: '开头是 sk-TH-…',
      },
    },
    faq: {
      heading: '常见问题',
      items: [
        {
          q: '要会写命令行吗？',
          a: '不用。AiBOX 全程是按钮和点击：选 OpenClaw、照提示走、要 key 的时候粘进去。你不需要打开终端。',
        },
        {
          q: 'OpenClaw 收费吗？',
          a: 'OpenClaw 本身免费、开源——你也可以自己装。通过 AiBOX 安装它仍然需要一组 AiBOX 激活码，因为激活码解锁的是安装器。',
        },
        {
          q: '我的 key 存在哪里？',
          a: '存在你自己电脑上 OpenClaw 自己的配置文件里（~/.config/openclaw/openclaw.json5）。它不经过我们——我们连能收到它的服务器都没有。',
        },
        {
          q: '我的 Node 版本太旧，AiBOX 会动我系统里现有的东西吗？',
          a: '不会。AiBOX 是在旁边另装一份受支持的 Node，你现有的那份原封不动。',
        },
        {
          q: '支持 macOS 吗？',
          a: 'OpenClaw 本身 Windows / macOS 都能跑，AiBOX 也是。去下载页选你的系统就行——macOS 版需要 macOS 12 以上。',
          link: { href: '/download/', label: '去下载页' },
        },
        {
          q: 'Windows 弹「未知发布者」，要紧吗？',
          a: '那是 SmartScreen 对没签名程序的常规动作：Windows 没见过这个文件而已。四下点过去就进去了。',
          link: { href: '/guides/smartscreen/', label: '打开 SmartScreen 图文教程' },
        },
      ],
    },
    changelog: {
      heading: '版本与更新',
      versionH: '当前版本',
      updatedH: 'registry 数据更新于',
      upstreamH: '上游项目',
      dailyNote: '版本号与校验值由探活 CI 每 6 小时重新核对——上游发新版，这一页跟着更新。',
      releases: '上游 Releases',
      unknown: '暂不可用',
    },
    feedback: {
      heading: '有问题？',
      body: '步骤不对、报错看不懂、错别字——去反馈页或发邮件，有人看。',
      cta: '打开反馈页',
    },
  },

  collections: {
    coding: {
      title: 'AI 编程工具',
      lede: '七种让 AI 陪你写代码的方式——挑一个跟你工作方式合的。',
      sourceNote: '下面每个工具都能用 AiBOX 安装，Windows 和 macOS 都行，下载带校验。',
      pickTitle: '我该选哪个？',
      viewGuide: '看教程',
      backToCatalog: '回到完整目录',
      groups: [
        {
          title: '先选：装进现有编辑器的插件',
          note: '编辑器照旧用，AI 住进去。',
          items: {
            cline: {
              when: '你天天在 VS Code 里，想要个谨慎的智能体',
              detail: '改文件、跑命令、查网页都行，但每一步都先问你。',
            },
            continue: {
              when: '你想同时要补全和对话',
              detail: 'VS Code 与 JetBrains 插件：对话式改代码、补全、多文件修改。',
            },
          },
        },
        {
          title: '后选：自带终端或编辑器的完整工具',
          note: '这类有自己的工作台，不用你现有的编辑器。',
          items: {
            aider: {
              when: '你习惯终端和 git',
              detail: '在命令行里结对编程，边写边提交，兼容所有主流模型。',
            },
            zed: {
              when: '你想要一个快、且自带 AI 的编辑器',
              detail: 'Rust 原生，秒开，带智能体面板，也能挂外部智能体。',
            },
            codex: {
              when: '你就要 OpenAI 官方的编码智能体',
              detail: '一个自带运行时的可执行文件：派个任务，它自己改代码跑命令。',
            },
            opencode: {
              when: '你想要桌面应用加终端 TUI',
              detail: 'MIT 许可，支持 OpenRouter、Anthropic 或本地模型。',
            },
            pi: {
              when: '你想自己搭一个智能体工具箱',
              detail: '统一的模型接口、智能体循环、TUI 和编码 CLI，自带运行时，不需 Node。',
            },
          },
        },
      ],
      ctaH: '想装一个？',
      cta: '下载 AiBOX',
    },
    localModels: {
      title: '在自己电脑上跑 AI 模型',
      lede: '不用 API key、不用月费、数据不出机器——先装一个引擎，再装一个跟它说话的客户端。',
      sourceNote: '下面每个工具都能用 AiBOX 安装，Windows 和 macOS 都行，下载带校验。',
      pickTitle: '它们是怎么配合的',
      viewGuide: '看教程',
      backToCatalog: '回到完整目录',
      groups: [
        {
          title: '第一步：负责跑模型的引擎',
          note: '先装这个。它负责下载模型权重，并在你机器上把模型跑起来。',
          items: {
            ollama: {
              when: '你想走最简单的路，模型选择也最多',
              detail: '一条命令跑几千个开放模型（Llama、Qwen、Gemma…），也是图像与视频工具的地基。',
            },
            gpt4all: {
              when: '你更想要一个界面友好的桌面应用',
              detail: 'Nomic 的离线应用：聊天、构建本地文档库，全程不调 API。',
            },
            llamafile: {
              when: '你想占用空间最小',
              detail: 'Mozilla 的单文件运行器：一个可执行文件加一个 GGUF 就是完整的聊天服务器。',
            },
          },
        },
        {
          title: '第二步：跟它对话的客户端',
          note: '这些可以直接连本地引擎（Ollama），而不是付费的云端 API。',
          items: {
            chatbox: {
              when: '你想要一个干净的聊天窗口',
              detail: '桌面聊天客户端，能连本地 Ollama 模型，也能连云端供应商。',
            },
            'cherry-studio': {
              when: '你想把很多家模型放在一起看',
              detail: '多模型桌面客户端——云端 API 和你自己本地的模型并排摆着。',
            },
            lobechat: {
              when: '你想要一个自托管的网页版聊天',
              detail: '开源聊天界面，可以跑在自己电脑上，也可以放到服务器。',
            },
          },
        },
      ],
      ctaH: '想装一个？',
      cta: '下载 AiBOX',
    },
    chatClients: {
      title: '跟 AI 聊天，用哪个客户端？',
      lede: '六个用法完全不同的聊天客户端——按你到底想拿它干什么来挑。',
      sourceNote: '下面每个工具都能用 AiBOX 安装，Windows 和 macOS 都行，下载带校验。',
      pickTitle: '我该选哪个？',
      viewGuide: '看教程',
      backToCatalog: '回到完整目录',
      groups: [
        {
          title: '日常聊天',
          note: '就是聊天窗口，随手切换模型厂商。',
          items: {
            chatbox: {
              when: '你想要一个小而干净的聊天窗口',
              detail: '轻量简单：key 自己带，对话记录留在你自己电脑上。',
            },
            'cherry-studio': {
              when: '你想要一个打磨好的桌面工作台',
              detail: '聊天、写代码辅助、翻译一个应用搞定，同时接多家模型。',
            },
          },
        },
        {
          title: '功能更全的工作台',
          note: '不止聊天：本地文档、多个智能体、记忆、MCP 工具。',
          items: {
            lobechat: {
              when: '你想在一个客户端里要最多功能',
              detail: '五家云端厂商加本地 Ollama，还有多智能体对话、记忆和 MCP 工具。',
            },
            jan: {
              when: '你希望断网也能继续用',
              detail: '离线优先的工作台：对话、文档、助手全在本机。',
            },
            'anything-llm': {
              when: '你想拿自己的文件问问题',
              detail: '丢进文档就变成私有知识库，回答还会标出出处。',
            },
          },
        },
        {
          title: '角色扮演',
          note: '角色驱动的对话——跟「问一句答一句」是两种活。',
          items: {
            sillytavern: {
              when: '你想要角色驱动的剧情',
              detail: '在本机浏览器里跑。需要先装好 Git 和 Node.js 18+，是这几个里唯一有前置步骤的。',
            },
          },
        },
      ],
      ctaH: '想装一个？',
      cta: '下载 AiBOX',
    },
  },

  landing: {
    hero: {
      eyebrow: '应用教程',
      cta: '下载 AiBOX',
      jumpReq: '系统要求',
      jumpGuide: '安装教程',
      back: '返回应用目录',
      iconNote: '图标来自 registry',
    },
    requirements: {
      heading: '系统要求',
      nodeH: 'Node.js 版本',
      bundledH: '无需额外运行时',
      bundled: '这个应用自带运行环境——不用另装 Node.js、Python 或其它依赖。',
      rec: '推荐',
      ok: '支持',
      bad: '不支持',
      nodeNote: '本机没有或版本太旧？AiBOX 会在旁边装一份受支持的 Node.js，你现有的那份原封不动。',
      osH: '支持平台',
      dataH: '配置与数据',
      configH: '配置文件写到',
      dataNote: '数据全部留在你自己电脑上，不上传任何地方。卸载 = 删掉这些文件夹。',
      updatedH: 'registry 数据更新于',
      placeholder: '占位 · registry 暂不可用',
    },
    install: {
      heading: '三步装好',
      steps: [
        {
          t: '装上 AiBOX',
          d: 'Windows 和 macOS 各一个便携文件，双击就跑——不用安装、不要管理员权限。',
          cta: '去下载',
        },
        {
          t: '选中 {name}',
          d: '打开 AiBOX 应用目录，找到 {name} 点安装。AiBOX 先检查你机器上已有什么，只补缺的。',
          cta: '',
        },
        {
          t: '跟着向导点',
          d: 'AiBOX 会校验下载文件。如果桌面向导支持你所选应用、系统和服务商的配置，请在向导里检查并确认。需要手动配置时，按教程在应用内填写所需凭据。完成后在应用中测试连接。',
          cta: '',
        },
      ],
      done: '装到能用为止。',
      manual: '想自己手动装？完整文字教程就在下面。',
      manualCta: '看教程',
    },
    guide: {
      heading: '安装教程',
      lede: '同样步骤的文字版——按自己的节奏来。',
      empty: '这个应用的文字教程还在整理中。照上面三步就能装好。',
    },
    providers: {
      heading: '模型 / API key 配置',
      lede: '在这里查看可用的服务商。如果桌面向导提供配置选项，可在向导内确认。需要手动配置时，请按应用教程在本机操作。',
      local: '本地模型，无需 API key。',
      oauth: '用账号登录即可，不用复制 key。',
      apiKey: '需要服务商的 API key。',
      getKey: '去拿 key',
      sharedWith: '同一个 key 在这里还能用于另外 {count} 个应用。',
      writtenTo: '目录记录的配置路径',
      /** TokensHubs 卡片说明（支持 openrouter 的应用在卡片区头部插卡；en/zh 成对） */
      tokensHubsDesc: 'OpenAI / Anthropic 兼容接口，一个 key 通吃 49 个模型，按量计费。',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic（Claude）',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude 订阅号',
        ollama: 'Ollama（本地）',
        'openai-compatible': '任意 OpenAI 兼容接口',
        'nous-portal': 'Nous Portal',
        custom: '自定义接口',
      },
    },
    faq: {
      heading: '常见问题',
      items: [
        { q: '{name} 支持哪些平台？', a: '{platforms} 都能装——在对应系统上用 AiBOX 一键安装。' },
        {
          q: '{name} 难装吗？',
          a: '难度 {difficulty} / 5。下载和配置都由 AiBOX 完成，你只要点向导、需要 key 时粘贴一下。',
        },
        {
          q: '{name} 的数据存在哪？',
          a: '全部留在你自己电脑上：{dataPaths}。卸载就是删掉这些，不会上传任何东西。',
        },
        {
          q: '出问题了怎么办？',
          a: '步骤过时、报错看不懂、错别字——告诉我们，这一页马上修。',
          link: { href: '/feedback/', label: '反馈问题' },
        },
      ],
    },
    changelog: {
      heading: '版本与更新',
      versionH: '当前版本',
      updatedH: 'registry 数据更新于',
      upstreamH: '上游项目',
      dailyNote: '版本号由探活每 6 小时重新核对——上游发新版，这一页跟着更新。',
      liveNew: '发现较新版本 · 刚刚检查',
      liveNote: '页面数据构建于 {stamp}；打开页面时会再检查一次最新版本。',
      unknown: '暂不可用',
    },
    feedback: {
      heading: '有问题？',
      body: '步骤不对、报错看不懂、错别字——去反馈页或发邮件，有人看。',
      cta: '打开反馈页',
    },
  },

  giveaway: {
    title: '免费抢激活码',
    lede: '每批放出限量激活码：通过人机验证，点一下「抢一张」，码只会显示给抢到的人。手慢无。',
    status: {
      loading: '正在查看活动状态…',
      none: '当前没有进行中的活动，请稍后再来。',
      scheduled: '距离下一批开始',
      active: '活动进行中 · 先到先得',
      paused: '活动暂停中，请稍后再来',
      ended: '本期活动已结束',
      soldOut: '本期激活码已全部抢完',
      unavailable: '抢码服务暂时不可用，请稍后刷新重试。',
      turnstileMissing: '人机验证尚未配置，抢码暂时关闭。',
      turnstileLoading: '正在加载人机验证…',
    },
    labels: {
      masked: '码只在你抢到后出现，其他人看不到',
      maskedHint: '点一下抢一张，先到先得。',
      remaining: '待抢',
      claimed: '已抢',
      activated: '其中已兑换',
      unit: '张',
      dailyRule: '每天 {{daily}} 张 · 共 {{days}} 天',
      nextDrop: '下一批发放：{{time}}',
      startsAt: '首日发放：{{time}}',
      latestClaimed: '最近一张：已被抢，等待在 AiBOX 中激活',
      latestActivated: '最近一张：已被兑换 ✓',
      latestNone: '还没有人抢，快来抢第一张',
      verified: '验证通过',
      verifying: '正在验证…',
      turnstileHint: '快速人机验证，挡住脚本刷码，只需一秒。',
      beforeStart: '活动还没开始，倒计时中。',
      liveNow: '现在可以抢',
      waitNext: '下一批还有',
    },
    timezones: {
      label: '时间显示时区',
      hint: '页面所有时间按你选择的时区显示（默认 UTC）；点击上方时区可切换。',
      utc: 'UTC',
      beijing: '北京',
      tokyo: '东京',
      london: '伦敦',
      berlin: '柏林',
      newYork: '纽约',
      losAngeles: '洛杉矶',
      sydney: '悉尼',
    },
    claim: {
      badge: '抢到了！',
      button: '抢一张激活码',
      busy: '正在抢码…',
      codeLabel: '你的激活码',
      codeHint: '只显示给你、只在这个页面显示这一次。请立刻复制或记下——离开或刷新本页后不会再次显示。',
      copy: '复制激活码',
      copied: '已复制',
      stepsH: '三步完成激活',
      steps: [
        '打开 AiBOX → 设置 → 启用。',
        '把这串 8 位激活码粘贴到输入框。',
        '点「启用」。这台机器立即解锁；请保存好激活码，以后恢复本机时会用到。',
      ],
      warning: '请勿转发给他人：一张码只能解锁一台机器，被别人先用掉后你就无法再用了。',
    },
    errors: {
      'turnstile-failed': '人机验证没有通过，请重新完成验证再试。',
      'rate-limited': '你的网络尝试次数过多，请等 {{minutes}} 分钟后再试。',
      'session-required': '页面会话已过期，请刷新页面并重新验证。',
      'already-claimed': '你在这场活动中已经抢到过一张了，把机会留给别人吧！',
      'ip-limit': '这个网络在本场活动的领取数量已达上限。',
      'daily-empty': '今天这一批刚被抢完，下一批到点再来。',
      'sold-out': '本场活动的激活码已全部抢完。',
      'not-started': '活动还没开始。',
      paused: '活动暂停中。',
      ended: '本期活动已结束。',
      'no-campaign': '当前没有进行中的活动。',
      'bad-request': '请求没有成功，请刷新页面重试。',
      unavailable: '抢码服务暂时不可用，请稍后再试。',
      generic: '出了点问题，请刷新页面重试。',
    },
    rulesH: '活动规则',
    rules: [
      '每天按首日发放时间放出当天这一批（按页面所选时区显示，默认 UTC）；没抢完的码会留到后面继续可抢，抢完为止。',
      '通过人机验证后点击「抢一张激活码」；码只显示给抢到的人。',
      '一张激活码只能解锁一台机器：在 AiBOX → 设置 → 启用 里输入。',
      '免费码是独立批次的普通 AiBOX 激活码，不影响正常购买或线下发放的激活码。',
    ],
    footerNote: '一码一机。免费码是独立批次的普通 AiBOX 激活码，不影响正常购买/发放的码。页面时间按你选择的时区显示（默认 UTC）。',
    back: '返回首页',
  },

  chrome: {
    skip: '跳到正文',
  },
};

/** 完整译文（历史上只有 en 与 zh 是整份的）。 */
export const pagesDict: Record<string, PagesDict> = { en, zh };

/**
 * 分组级译文：顶层分组整组替换，未翻的分组回落英文。
 * 文件按语言拆开（`pages.<route>.ts`），加语种 = 新建一个文件 + 在这里登记一行。
 */
const partials: Record<string, PagesPartial> = {
  'zh-tw': pagesZhTw,
  ja: pagesJa,
  ko: pagesKo,
  fr: pagesFr,
  de: pagesDe,
  es: pagesEs,
  pt: pagesPt,
  id: pagesId,
  hi: pagesHi,
  vi: pagesVi,
  tr: pagesTr,
};

export function pt(lang: Lang): PagesDict {
  const full = pagesDict[lang];
  if (full) return full;
  const partial = partials[lang];
  if (!partial) return pagesDict.en;
  // 顶层整组替换（partial 里出现的组整体顶掉 en 的同名组）
  return { ...pagesDict.en, ...partial } as PagesDict;
}
