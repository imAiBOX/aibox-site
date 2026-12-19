// i18n 字典（en 基线；13 语种共存，未译处逐键回落英文）
//
// 约定（2026-12-08 多语言波 0 定案）：
// - **en 是基线且必须齐全**（`Dict` = typeof en）；
// - 其它语种是 `DeepPartial<Dict>`：**允许缺键**，缺的键静默回落英文 ——
//   绝不允许把 key 名漏到页面上（那是最糟的「国际化」）；
// - 语种清单在 `src/lib/langs.ts`（13 条）；这里只放文案。

import { LANG_ROUTES, nativeNameOf } from '../lib/langs.ts';
import dictZhTw from './dict.zh-tw.ts';
import dictJa from './dict.ja.ts';
import dictKo from './dict.ko.ts';
import dictFr from './dict.fr.ts';
import dictDe from './dict.de.ts';
import dictEs from './dict.es.ts';
import dictPt from './dict.pt.ts';
import dictId from './dict.id.ts';
import dictHi from './dict.hi.ts';
import dictVi from './dict.vi.ts';
import dictTr from './dict.tr.ts';

/** 路由段（`en` / `zh` / `zh-tw` / `ja` …）。合法性由 `src/lib/langs.ts` 校验。 */
export type Lang = string;

/** 全部语种路由段（`['en','zh','zh-tw',…]`；遍历页面生成用）。 */
export const LANGS: readonly string[] = LANG_ROUTES;

/** 语言自称（菜单显示；`en` → English、`zh` → 简体中文）。 */
export const langLabel: Record<string, string> = Object.fromEntries(
  LANG_ROUTES.map((route) => [route, nativeNameOf(route)]),
);

const en = {
  brand: 'AiBOX.im',
  brandSub: 'Portable AI toolbox',
  nav: {
    home: 'Home',
    catalog: 'Apps',
    collections: 'Topics',
    topicCoding: 'AI coding tools',
    topicLocalModels: 'Run models locally',
    topicChatClients: 'Chat clients',
    download: 'Download',
    free: 'Free codes',
    faq: 'FAQ',
    about: 'About',
    feedback: 'Feedback',
    privacy: 'Privacy',
  },
  hero: {
    title: 'Installed until it works.',
    lede: 'Most AI tools hand you a tutorial written for someone who already lives in a terminal. AiBOX does that part: it reads the machine, installs what is missing in order, writes in your key — and keeps going until the app really answers.',
    cta: 'Download AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · portable, no admin rights, no sign-up',
    secondary: 'Browse the app catalog',
    logoAlt: 'AiBOX.im logo — pixel robot face above the AiBOX.im wordmark',
  },
  // 首页产品截图区（2026-12-16 加入）：两张 macOS 0.1.70 真机截图，已裁掉会暴露本机应用/进程的区域
  shots: {
    title: 'What it actually looks like.',
    lede: 'Two unedited screenshots of AiBOX 0.1.73 on macOS. The same screens ship on Windows.',
    catalogAlt: 'AiBOX Pick an app screen: a search box, category filters with counts, and a header reading 44 apps, all unlocked by one activation code.',
    catalogCap: 'Pick an app. Every category carries a live count; one activation code covers the whole catalog.',
    netsecAlt: 'AiBOX Settings › Network & security on macOS: a four-line check reporting DNS resolution failure, with Restore automatic (recommended) and Use public DNS buttons below.',
    netsecCap: 'Settings › Network & security. Four lines say what is wrong; when a proxy tool has changed DNS, one click puts the machine back on automatic.',
  },
  steps: {
    title: 'Four steps. That is all.',
    items: [
      { t: 'Download AiBOX', d: 'One portable file per platform. Double-click it and it runs — no installer, no admin prompt.' },
      {
        t: 'Unlock it once',
        d: 'One activation code unlocks one machine. Paste it in once: no account, no subscription, nothing to renew later.',
      },
      { t: 'Pick an app', d: 'Choose from the catalog. AiBOX checks what your machine already has before touching anything.' },
      { t: 'Follow the clicks', d: 'It installs in order, fills in your API key, and does not call it done until the app really answers.' },
    ],
    done: 'done',
  },
  // 首页「为什么不照教程自己装」：痛点 → 我们怎么做（左标题 + 右三条，编辑式排版，不做三等宽卡片）
  why: {
    title: 'Why not just follow the tutorial?',
    lede: 'Because every tutorial is written for a machine that is already set up. These are the three places people actually get stuck — and what AiBOX does instead.',
    cards: [
      {
        h: 'Tutorials assume the machine is ready',
        p: 'Which runtime, which version, which path, which variable — and what if an old one is already installed? AiBOX reads the machine first, works out the gap and installs only that. The Node, Python and Git you already use stay exactly as they are.',
      },
      {
        h: 'A green checkmark is not a working app',
        p: 'AiBOX sends a real request through the app it just configured, and only then calls it finished. If nothing comes back, it names the step that failed — in plain words, not in a log file you have to read.',
      },
      {
        h: 'When it does break, the report is one click',
        p: 'Version, step, error code — you see the full text before anything is sent, and we get numbers instead of “it doesn’t work”. A human reads it, and the fix ships in the next build.',
      },
    ],
  },
  catalog: {
    title: 'App catalog',
    lede: 'Rendered at build time from the public aibox-registry repository — the same data source the installer reads.',
    sourceLive: 'live · from registry',
    sourceFallback: 'placeholder · registry unavailable',
    difficulty: 'Difficulty',
    platforms: 'Platforms',
    status: 'Status',
    empty: 'No apps published yet — the registry is still being filled in.',
    difficultyLevel: (n: number) => `${n} / 5`,
    // 状态徽章（原文直出英文对小白不友好 —— 中文页也显示 "stable"）
    statusStable: 'stable',
    statusPreview: 'preview',
    statusBuilding: 'building',
    statusPlanned: 'planned',
    statusAvailable: 'available',
    statusReady: 'ready',
    statusInstallable: 'installable',
  },
  // 首页首屏（2026-12-09）：推荐 + 分类入口 + 全部应用折叠区
  home: {
    recommended: {
      title: 'Start with these',
      lede: 'Editorial picks first; otherwise ranked by real downloads and installs.',
      count: (n: number) => `${n} apps to start with`,
      cta: 'See all apps',
      reasons: {
        beginnerOneKey: 'easiest start · one key for many providers',
        oneKey: 'one key works across providers',
        beginner: 'low difficulty — good first install',
        popular: 'popular with users',
        general: 'ready to use once installed',
      },
    },
    categories: {
      title: 'Browse by category',
      lede: 'Same data source as the installer. Counts update on every build.',
      all: 'All',
      jump: 'Jump to this category',
    },
    allApps: {
      title: 'All apps',
      count: (n: number) => `${n}`,
      open: 'Show all apps',
      close: 'Hide the list',
      hint: 'Every app in the catalog, grouped by category — kept in the page so links work without JavaScript.',
      searchPlaceholder: 'Search all apps — name or category…',
      noMatches: 'Nothing matches — try another word, or clear the search.',
      clear: 'Clear',
      cta: 'Open the full catalog page',
    },
  },
  footer: {
    note: 'No account needed. No tracking cookies.',
    copy: '© 2026 AiBOX.im · catalog data from GitHub, pages built as static HTML.',
    // 独立声明：页脚必须标注
    independent:
      'Aibox is an independent community project and is not affiliated with the official apps listed.',
    github: 'GitHub',
    linksTitle: 'Pages',
    builtAt: 'Built',
    staleHint: 'Seeing old data? Refresh',
  },
  // —— 零散 UI 标签（原来散落在 16 个组件里的中英文二元分支，现在统一走字典）——
  labels: {
    viewGuide: 'View guide',
    appFolder: 'the app’s own folder',
    officialBrandMark: 'official brand mark',
    statsPaused: 'Stats paused',
  },
  // —— 未翻译语种的提示条（translated=false 时页面顶部渲染）——
  notice: {
    untranslated: (name: string) => `This page isn't translated into ${name} yet — showing English for now.`,
    englishVersion: 'English',
    /** 下载页顶部旧版提醒（文案原文搬家） */
    downloadUpgrade:
      'If you use AiBOX v0.1.20 or earlier, update first. Until then, follow the official uninstall instructions for OpenClaw, Cline, Continue, Pi, or Nanobot. Avoid uninstalling or reinstalling these apps from within AiBOX.',
  },
  // —— SEO 标题/描述（每页两条；逐字沿用改造前的字符串，改文案请改这里）——
  // 为什么进字典：13 语种共用同一套页面组件，标题/描述不能再靠 if 分支拼；
  // 未翻译语种由 t() 逐键回落英文（诚实：英文内容配英文描述，不假翻译）。
  seo: {
    home: {
      title: 'AiBOX - Installed until it works | aibox.im',
      desc: 'AiBOX installs desktop AI tools for you: it checks your PC, installs what is missing in order, writes your API key, and proves the app answers before it calls it done. Portable, no admin rights.',
    },
    apps: {
      title: 'App catalog - AI tools AiBOX can install for you | aibox.im',
      desc: 'The AiBOX app catalog: difficulty, platforms and status at a glance. Data comes from the GitHub registry, checked every day.',
    },
    collections: {
      coding: {
        title: 'Which AI coding tool should you use? — install with AiBOX | aibox.im',
        desc: 'Seven AI coding tools compared: the one that lives in VS Code, the one that lives in your terminal, the editor with AI built in. All installable with AiBOX.',
      },
      localModels: {
        title: 'Run AI models on your own computer — install with AiBOX | aibox.im',
        desc: 'Run open AI models on your own computer — no API key, no bill, no data leaving your machine. Pick an engine, then a client that talks to it.',
      },
      chatClients: {
        title: 'Chat with AI — pick your client | aibox.im',
        desc: 'Six AI chat clients compared: everyday chat windows, full workspaces with memory and MCP tools, and roleplay frontends. All installable with AiBOX.',
      },
    },
    download: {
      title: 'Download AiBOX - portable Windows & macOS builds with checksums | aibox.im',
      desc: 'Download the AiBOX portable build for Windows or macOS — no installer, no admin rights. Version, SHA-256 checksum and the SmartScreen / Gatekeeper guides included.',
    },
    faq: {
      title: 'FAQ - install AI apps without the terminal | aibox.im',
      desc: 'Plain answers: do I need a terminal, is it safe, admin rights, uninstall, where your API key lives, network problems.',
    },
    about: {
      title: 'About AiBOX - an independent community project | aibox.im',
      desc: 'What AiBOX is and is not: an independent, community-built portable installer that gets desktop AI tools actually working, with published checksums for every release.',
    },
    feedback: {
      title: 'Feedback - email and in-app report | aibox.im',
      desc: 'Hit a bug or an install that will not finish? Use the in-app one-click report or email hi@aibox.im — scrubbed diagnostics help most.',
    },
    giveaway: {
      title: 'Free activation code drop — claim a code for AiBOX | aibox.im',
      desc: 'Claim a free AiBOX activation code drop: pass a quick human check, tap once — the code is shown only to the person who claims it. First come, first served.',
    },
    privacy: {
      title: 'Privacy - no cookies, no account, your key never passes through us | aibox.im',
      desc: 'AiBOX privacy: no cookies, no account, your API key stays on your machine, logs stay local, and nothing here identifies you.',
    },
    gatekeeper: {
      title: 'macOS blocked the app - right-click to open in four steps | aibox.im',
      desc: '“macOS cannot verify the developer” in four steps: right-click → Open → allow in Privacy & Security → done. Why it happens and how to check the checksum.',
    },
    smartscreen: {
      title: 'Windows SmartScreen warning - continue the install in four steps | aibox.im',
      desc: '“Windows protected your PC” in four steps: More info → Run anyway → confirm → open. SHA-256 verification included.',
    },
    netcheck: {
      title: 'Network self-check - slow downloads and install errors | aibox.im',
      desc: 'Slow download or a network error mid-install? Five checks: internet, GitHub reachability, another network, let AiBOX switch mirrors, export diagnostics.',
    },
    openclaw: {
      title: 'OpenClaw install guide 2026 - set it up without the terminal | aibox.im',
      // 条数与列举由页面按实际卡片数传入，与页面永远一致
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw install guide: three steps to install, API key setup in ${pathCount} paths (${pathNames}), system requirements and FAQ.`,
    },
    // 通用应用落地页（registry 驱动，模板化）：{name} = 应用名（品牌名不翻译）
    landing: {
      title: (name: string) => `${name} install & setup guide | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name} install guide: three steps to set it up — ${tagline || 'system requirements, model setup and FAQ on one page.'}`,
      descShort: (raw: string) => `${raw} — system requirements, versions and FAQ.`,
    },
  },
};

/** en 基线的结构（其它语种是它的深可选版本）。 */
type Dict = typeof en;

/** 深度可选：对象逐键可选，函数/字面量原样。 */
type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;

/** 已翻译语种（未列出的语种**整页回落英文**）。 */
const zh: DeepPartial<Dict> = {
  brand: 'AiBOX.im',
  brandSub: '智能盒子',
  nav: {
    home: '首页',
    catalog: '应用目录',
    collections: '专题',
    topicCoding: 'AI 编程工具',
    topicLocalModels: '本地跑模型',
    topicChatClients: '聊天客户端',
    download: '下载',
    free: '免费抢码',
    faq: '常见问题',
    about: '关于',
    feedback: '反馈',
    privacy: '隐私',
  },
  hero: {
    title: '装到能用为止。',
    lede: '大多数 AI 工具的教程，是写给已经在用终端的人看的。AiBOX 把这一段替你做完：先读你的机器，按顺序补上缺的东西，写进你的 key——直到应用真的回上话，才算装完。',
    cta: '下载 AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · 绿色免安装，不要管理员权限，不用注册',
    secondary: '先逛逛应用目录',
    logoAlt: 'AiBOX.im 标志——像素方块脸在上、AiBOX.im 字标在下',
  },
  shots: {
    title: '先看看它打开是什么样。',
    lede: '两张 macOS 上 AiBOX 0.1.73 的界面实拍，没有修图。Windows 上是同一套界面。',
    catalogAlt: 'AiBOX「选择应用」界面：搜索框、带数量的类别筛选标签，顶部写着 44 个应用 · 一组激活码全部解锁。',
    catalogCap: '选择应用：按类别挑，每一类标着数量；一组激活码解锁整个目录。',
    netsecAlt: 'AiBOX 设置 › 网络与安全（macOS）：四行体检显示「DNS 不通 — 通常是代理软件改了 DNS」，下方有「恢复自动（推荐）」和「改用公共 DNS」按钮。',
    netsecCap: '设置 › 网络与安全：四行先说清哪里不通；代理软件改了 DNS，一键恢复成自动获取。',
  },
  steps: {
    title: '一共四步。',
    items: [
      { t: '下载 AiBOX', d: '每个平台一个便携文件，双击即用——没有安装器，也不弹管理员权限。' },
      {
        t: '激活一次',
        d: '一组激活码解锁一台电脑。填一次就记住：不用注册账号、没有订阅，之后也不用再操心。',
      },
      { t: '选一个应用', d: '从目录里挑一个。AiBOX 先体检本机已有环境，再决定装什么。' },
      { t: '跟着点下去', d: '按序自动安装、帮你填好 key，最后真的发一次请求，验证它能用。' },
    ],
    done: '完成',
  },
  why: {
    title: '为什么不照教程自己装？',
    lede: '因为教程都默认你的电脑已经就绪。真正卡住新手的，几乎总是这三处——AiBOX 直接替你绕过去。',
    cards: [
      {
        h: '教程默认机器已经就绪',
        p: '哪个运行时、哪个版本、装到哪、环境变量怎么填——已经装过一个旧版本又怎么办？AiBOX 先读机器再动手，只补缺的那一块；你原来的 Node、Python、Git 一点不动。',
      },
      {
        h: '绿勾不等于真能用',
        p: 'AiBOX 会在刚配好的应用里真的发一次请求，回来了才算装完。没回来，它就直说是哪一步卡住——用人话，不是让你自己去读日志。',
      },
      {
        h: '真出问题时，上报只要一次点击',
        p: '版本、步骤、错误码：发之前把全文摊给你看，我们拿到的是一组数字，而不是一句「装不上」。有人真的会看，修好就进下一个版本。',
      },
    ],
  },
  catalog: {
    title: '应用目录',
    lede: '构建时从公开仓库 aibox-registry 拉取——与安装器读取的是同一份数据源。',
    sourceLive: '实时 · 来自 registry',
    sourceFallback: '占位 · registry 暂不可用',
    difficulty: '难度',
    platforms: '平台',
    status: '状态',
    empty: '暂无已发布应用——registry 还在填充中。',
    difficultyLevel: (n: number) => `${n} / 5`,
    // 状态徽章（与英文页保持同一语义，但用中文说人话）
    statusStable: '稳定',
    statusPreview: '预览中',
    statusBuilding: '开发中',
    statusPlanned: '计划中',
    statusAvailable: '可安装',
    statusReady: '就绪',
    statusInstallable: '可安装',
  },
  // 首页首屏（2026-12-09）：推荐 + 分类入口 + 全部应用折叠区
  home: {
    recommended: {
      title: '先装这几个',
      lede: '运营推荐优先；未设置时按真实下载与安装热度排序。',
      count: (n: number) => `先看这 ${n} 个`,
      cta: '看全部应用',
      reasons: {
        beginnerOneKey: '最好上手 · 一个 key 通吃多家',
        oneKey: '一个 key 通吃多家',
        beginner: '难度低，适合第一次装',
        popular: '用的人多',
        general: '装完即可用',
      },
    },
    categories: {
      title: '按类别浏览',
      lede: '和安装器读的是同一份数据，数量每次构建更新。',
      all: '全部',
      jump: '跳到这个类别',
    },
    allApps: {
      title: '全部应用',
      count: (n: number) => `${n}`,
      open: '展开全部应用',
      close: '收起列表',
      hint: '目录里的每个应用，按类别分组——全部保留在页面里，不开 JS 也能点。',
      searchPlaceholder: '搜索全部应用——名称或类别…',
      noMatches: '没找到——换个词，或者清空搜索。',
      clear: '清空',
      cta: '打开完整目录页',
    },
  },
  footer: {
    note: '不需要账号，不设追踪 Cookie。',
    copy: '© 2026 AiBOX.im · 目录数据来自 GitHub，页面静态生成。',
    // 独立声明：页脚必须标注
    independent: 'Aibox 是独立社区项目，与所列应用官方无隶属关系。',
    github: 'GitHub',
    linksTitle: '页面',
    builtAt: '构建于',
    staleHint: '看到旧数据？刷新',
  },
  labels: {
    viewGuide: '查看教程',
    appFolder: '应用自己的文件夹',
    officialBrandMark: '官方品牌记忆点',
    statsPaused: '统计已暂停',
  },
  notice: {
    untranslated: (name: string) => `This page isn't translated into ${name} yet — showing English for now.`,
    englishVersion: 'English',
    downloadUpgrade:
      '如果你正在使用 AiBOX v0.1.20 或更早版本，请先更新。更新前，请通过 OpenClaw、Cline、Continue、Pi 或 Nanobot 的官方说明卸载，避免在 AiBOX 中卸载或重装这些应用。',
  },
  seo: {
    home: {
      title: 'AiBOX 智能盒子 - 装到能用为止 | aibox.im',
      desc: 'AiBOX 帮完全小白把桌面 AI 工具真正装好：自动体检、按序安装、填好 key，再真的发一次请求验证能用才算装完。绿色免安装，Windows / macOS。',
    },
    apps: {
      title: '应用目录 - AiBOX 能帮你装的 AI 工具 | aibox.im',
      desc: 'AiBOX 应用目录：难度、平台、状态一眼看清。数据来自 GitHub registry，每日校验。OpenClaw 等应用附中文安装教程。',
    },
    collections: {
      coding: {
        title: 'AI 编程工具怎么选 - AiBOX 一键安装 | aibox.im',
        desc: '七个 AI 编程工具横向对比：谁在 VS Code 里、谁在终端里、谁自带编辑器，一眼看清。全部可用 AiBOX 一键安装。',
      },
      localModels: {
        title: '在自己电脑上跑 AI 模型 - AiBOX 一键安装 | aibox.im',
        desc: '在自己电脑上跑开放 AI 模型——不用 API key、不用月费、数据不出机器。先选引擎，再选客户端。',
      },
      chatClients: {
        title: '跟 AI 聊天，用哪个客户端？ - AiBOX 一键安装 | aibox.im',
        desc: '六个 AI 聊天客户端横向对比：日常聊天窗口、带记忆和 MCP 工具的完整工作台、还有角色扮演前端。全部可用 AiBOX 一键安装。',
      },
    },
    download: {
      title: '下载 AiBOX - Windows 与 macOS 便携版与校验值 | aibox.im',
      desc: '下载 AiBOX 的 Windows 或 macOS 版：免安装、不要管理员权限。附当前版本号与 SHA-256 校验值，以及 SmartScreen / Gatekeeper 图文引导。',
    },
    faq: {
      title: '常见问题 - 不会命令行也能装好 | aibox.im',
      desc: '人话回答：要会命令行吗、安全吗、要不要管理员权限、怎么卸载、key 存哪、网络问题怎么办。',
    },
    about: {
      title: '关于 AiBOX - 独立社区项目 | aibox.im',
      desc: 'AiBOX（智能盒子）是什么、不是什么：独立社区项目、免安装，帮小白把桌面 AI 工具真正装好——每个发布包都公布 SHA-256 校验值。',
    },
    feedback: {
      title: '反馈 - 邮件与客户端一键上报 | aibox.im',
      desc: '遇到 bug 或装不上？用客户端一键上报或发邮件到 hi@aibox.im，附上脱敏诊断更快。',
    },
    giveaway: {
      title: '免费抢激活码 - 每天限量发放，先到先得 | aibox.im',
      desc: 'AiBOX 免费抢激活码活动：通过人机验证后点击抢码，激活码只显示给抢到的人；每天限量发放，先到先得，抢完为止。',
    },
    privacy: {
      title: '隐私说明 - 零 Cookie、不需要账号、key 不经过我们 | aibox.im',
      desc: 'AiBOX 隐私说明：官网无 Cookie、不需要账号，API key 只存在你本机，日志留在本地，也不会用任何东西认出你。',
    },
    gatekeeper: {
      title: 'macOS 打不开怎么办 - Gatekeeper 右键打开四步 | aibox.im',
      desc: '「无法验证开发者」四步图文：右键打开 → 确认 → 隐私与安全性「仍要打开」→ 之后不再询问。附未公证说明与 SHA-256 校验方法。',
    },
    smartscreen: {
      title: 'Windows SmartScreen 警告怎么办 - 四步继续安装 | aibox.im',
      desc: '「Windows 已保护你的电脑」四步图文：更多信息 → 仍要运行 → 确认 → 打开。附 SHA-256 校验方法。',
    },
    netcheck: {
      title: '网络自查 - 下载慢、装到一半报网络错误 | aibox.im',
      desc: '下载慢或安装报网络错误？五步自查：网通吗、GitHub 能开吗、换网络、让 AiBOX 换源、导出诊断。',
    },
    openclaw: {
      title: 'OpenClaw 安装教程 2026 - 不会命令行也能装好 | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw 中文安装教程：三步装好，API key 配置 ${pathCount} 条路径（${pathNames}），附系统要求、版本与常见问题。`,
    },
    landing: {
      title: (name: string) => `${name} 安装教程 - 不会命令行也能装好 | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name} 中文安装教程：三步装好，${tagline || '系统要求、模型配置、常见问题都在这一页。'}`,
      descShort: (raw: string) => `${raw}，附系统要求、版本与常见问题。`,
    },
  },
};

/** 逐语种译文（缺的语种 → undefined = 纯英文）。 */
export const dict: Record<string, DeepPartial<Dict>> = {
  en,
  zh,
  'zh-tw': dictZhTw,
  ja: dictJa,
  ko: dictKo,
  fr: dictFr,
  de: dictDe,
  es: dictEs,
  pt: dictPt,
  id: dictId,
  hi: dictHi,
  vi: dictVi,
  tr: dictTr,
};

/**
 * **已完整翻译**的语种（用于 `langs.ts` 的 `translated` 标记与 SEO 断言）。
 *
 * 与 `dict` 的 key 一一对应 —— 这里多一个就说明 sitemap/hreflang 会声明一个还没翻完的
 * 语种（虚假本地化），少一个则已翻好的语种拿不到 hreflang。
 */
export const TRANSLATED_ROUTES: readonly string[] = Object.keys(dict);

/** 是否是普通对象（数组、函数、null 都不算）。 */
function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * 逐键回落合并：`base`（en）里存在但 `override` 缺失的键**保留英文**。
 *
 * 只递归普通对象；数组/函数/字面量以 override 为准（数组整体替换 —— 逐元素合并会
 * 让「中文只翻了 2 条」的列表混出中英夹杂，比整段英文更糟）。
 */
function mergeFallback<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
  if (!isPlainObject(base) || !isPlainObject(override)) return override as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(override)) {
    out[k] = mergeFallback((base as Record<string, unknown>)[k], v);
  }
  return out as T;
}

/** 取某语种的完整字典（en 基线 + 该语种已翻译的键）。未知语种 → 纯英文。 */
export function t(lang: Lang): Dict {
  return mergeFallback(en, dict[lang]);
}
