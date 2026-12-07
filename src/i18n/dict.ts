// i18n 双语字典（en 基线；语言包最终 registry 化）
// 约定：en 为基线语言（key 必须齐全），zh 回落 en。

export type Lang = 'en' | 'zh';

export const LANGS: Lang[] = ['en', 'zh'];

export const langLabel: Record<Lang, string> = { en: 'English', zh: '中文' };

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
    faq: 'FAQ',
    about: 'About',
    feedback: 'Feedback',
    privacy: 'Privacy',
  },
  hero: {
    title: 'Installed until it works.',
    lede: 'AiBOX installs desktop tools for you — from a fresh PC to a real model reply. No terminal, no admin rights, no guessing what to type next.',
    cta: 'Download AiBOX',
    ctaHint: 'Windows · macOS · portable, nothing to install',
    secondary: 'Browse the app catalog',
    logoAlt: 'AiBOX.im logo — pixel robot face above the AiBOX.im wordmark',
  },
  steps: {
    title: 'Three steps. That is all.',
    items: [
      { t: 'Download AiBOX', d: 'One portable file per platform. Double-click it and it runs — no installer, no admin prompt.' },
      { t: 'Pick an app', d: 'Choose from the catalog. AiBOX checks what your machine already has before touching anything.' },
      { t: 'Follow the clicks', d: 'It installs in order, fills in your API key, and verifies the app really answers.' },
    ],
    done: 'done',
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
      lede: 'Picked from the catalog by popularity and how easy they are to get running.',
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
    note: 'Static site, no backend, no cookies. Anonymous traffic measured by Cloudflare Web Analytics (cookieless).',
    copy: '© 2026 AiBOX.im · data from GitHub, served as static HTML.',
    // 独立声明：页脚必须标注
    independent:
      'Aibox is an independent community project and is not affiliated with the official apps listed.',
    github: 'GitHub',
    linksTitle: 'Pages',
    builtAt: 'Built',
    staleHint: 'Seeing old data? Refresh',
  },
} ;

type Dict = typeof en;

const zh: Dict = {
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
    faq: '常见问题',
    about: '关于',
    feedback: '反馈',
    privacy: '隐私',
  },
  hero: {
    title: '装到能用为止。',
    lede: 'AiBOX 帮你把桌面工具真正装好——从一台新电脑到模型回复第一条消息。不开终端、不要管理员权限、不用猜下一步该敲什么。',
    cta: '下载 AiBOX',
    ctaHint: 'Windows · macOS · 绿色免安装',
    secondary: '先逛逛应用目录',
    logoAlt: 'AiBOX.im 标志——像素方块脸在上、AiBOX.im 字标在下',
  },
  steps: {
    title: '一共三步。',
    items: [
      { t: '下载 AiBOX', d: '每个平台一个便携文件，双击即用——没有安装器，也不弹管理员权限。' },
      { t: '选一个应用', d: '从目录里挑一个。AiBOX 先体检本机已有环境，再决定装什么。' },
      { t: '跟着点下去', d: '按序自动安装、帮你填好 key，最后真实验证它能用。' },
    ],
    done: '完成',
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
      lede: '按热门度和上手难度从目录里挑的，装完就能用。',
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
    note: '纯静态站，无后端、无 Cookie。匿名流量由 Cloudflare Web Analytics 统计（无 Cookie、无指纹）。',
    copy: '© 2026 AiBOX.im · 数据来自 GitHub，纯静态 HTML 输出。',
    // 独立声明：页脚必须标注
    independent: 'Aibox 是独立社区项目，与所列应用官方无隶属关系。',
    github: 'GitHub',
    linksTitle: '页面',
    builtAt: '构建于',
    staleHint: '看到旧数据？刷新',
  },
};

export const dict: Record<Lang, Dict> = { en, zh };

export function t(lang: Lang): Dict {
  return dict[lang] ?? dict.en;
}
