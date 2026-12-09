// 日本語のサイトコピー。欠けたキーは dict.ts の mergeFallback が英語で補う。
const dictJa = {
  brand: 'AiBOX.im',
  brandSub: 'ポータブル AI ツールボックス',
  nav: {
    home: 'ホーム',
    catalog: 'アプリ',
    collections: '特集',
    topicCoding: 'AI コーディングツール',
    topicLocalModels: 'ローカルでモデルを動かす',
    topicChatClients: 'チャットクライアント',
    download: 'ダウンロード',
    faq: 'よくあるご質問',
    about: 'AiBOX について',
    feedback: 'ご意見',
    privacy: 'プライバシー',
  },
  hero: {
    title: '動くようになるまで、入れてくれる。',
    lede: 'AiBOX がデスクトップツールの導入を代行します。新品の PC から、モデルの最初の返答まで。ターミナルも、管理者権限も、次に何を打つか迷うこともありません。',
    cta: 'AiBOX をダウンロード',
    ctaHint: 'Windows · macOS · インストール不要のポータブル版',
    secondary: 'アプリカタログを見る',
    logoAlt: 'AiBOX.im のロゴ — AiBOX.im のワードマークの上にピクセル調のロボットの顔',
  },
  steps: {
    title: '3ステップだけ。',
    items: [
      {
        t: 'AiBOX をダウンロード',
        d: '各プラットフォームにつきポータブルなファイルが1つ。ダブルクリックで起動します。インストーラーも管理者の確認もありません。',
      },
      {
        t: 'アプリを選ぶ',
        d: 'カタログから選ぶだけ。AiBOX は、何かに手を付ける前に、この PC に何が入っているかを確認します。',
      },
      {
        t: '画面の指示に従う',
        d: '順番にインストールし、API キーを設定し、アプリが本当に応答するかまで確認します。',
      },
    ],
    done: '完了',
  },
  catalog: {
    title: 'アプリカタログ',
    lede: '公開リポジトリ aibox-registry からビルド時に生成 — インストーラーが読むのと同じデータソースです。',
    sourceLive: 'ライブ · registry から取得',
    sourceFallback: 'プレースホルダー · registry に接続できません',
    difficulty: '難易度',
    platforms: 'プラットフォーム',
    status: '状態',
    empty: '公開中のアプリはまだありません — registry を準備中です。',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: '安定版',
    statusPreview: 'プレビュー版',
    statusBuilding: '開発中',
    statusPlanned: '計画中',
    statusAvailable: '提供中',
    statusReady: '準備完了',
    statusInstallable: 'インストール可能',
  },
  home: {
    recommended: {
      title: 'まずはこのあたりから',
      lede: '人気度と導入のしやすさでカタログから選んだものです。',
      count: (n: number) => `まずはこの ${n} 本`,
      cta: 'すべてのアプリを見る',
      reasons: {
        beginnerOneKey: 'いちばん簡単 · 1つのキーで複数のプロバイダーに対応',
        oneKey: '1つのキーで複数のプロバイダーに対応',
        beginner: '難易度が低く、最初の1本に最適',
        popular: '利用者が多い',
        general: 'インストールすればすぐ使える',
      },
    },
    categories: {
      title: 'カテゴリから探す',
      lede: 'インストーラーと同じデータソース。件数はビルドのたびに更新されます。',
      all: 'すべて',
      jump: 'このカテゴリへ移動',
    },
    allApps: {
      title: 'すべてのアプリ',
      count: (n: number) => `${n}`,
      open: 'すべてのアプリを表示',
      close: 'リストを閉じる',
      hint: 'カタログの全アプリをカテゴリ別に。JavaScript がなくてもリンクが開くよう、すべてページ内に保持しています。',
      searchPlaceholder: 'すべてのアプリを検索 — 名前またはカテゴリ…',
      noMatches: '該当するものがありません — 別のキーワードで試すか、検索をクリアしてください。',
      clear: 'クリア',
      cta: 'カタログページを開く',
    },
  },
  footer: {
    note: '静的サイト。バックエンドも Cookie もありません。匿名のアクセス数は Cloudflare Web Analytics（Cookie 不使用）で計測しています。',
    copy: '© 2026 AiBOX.im · データは GitHub から、静的 HTML として配信。',
    independent: 'Aibox は独立したコミュニティプロジェクトであり、掲載しているアプリの公式とは関係ありません。',
    github: 'GitHub',
    linksTitle: 'ページ',
    builtAt: 'ビルド',
    staleHint: '古いデータが表示されていますか？再読み込み',
  },
  labels: {
    viewGuide: 'ガイドを見る',
    appFolder: 'アプリ自身のフォルダー',
    officialBrandMark: '公式ブランドマーク',
    statsPaused: '統計を一時停止中',
  },
  notice: {
    untranslated: (name: string) => `このページはまだ${name}に翻訳されていません。現在は英語で表示しています。`,
    englishVersion: 'English',
    downloadUpgrade:
      'AiBOX v0.1.20 以前をお使いの場合は、先に更新してください。更新するまでは、OpenClaw、Cline、Continue、Pi、Nanobot の公式アンインストール手順に従ってください。これらのアプリを AiBOX の中からアンインストールしたり再インストールしたりしないでください。',
  },
  seo: {
    home: {
      title: 'AiBOX - 動くようになるまで、入れてくれる | aibox.im',
      desc: 'AiBOX はデスクトップの AI ツールを代わりに導入します。PC を確認し、順番にインストールし、API キーを設定し、本当に動くところまで確かめます。ポータブル版なので管理者権限は不要です。',
    },
    apps: {
      title: 'アプリカタログ - AiBOX がインストールできる AI ツール | aibox.im',
      desc: 'AiBOX のアプリカタログ。難易度、対応プラットフォーム、状態がひと目で分かります。データは GitHub の registry から取得し、毎日チェックしています。',
    },
    collections: {
      coding: {
        title: 'AI コーディングツールはどれを使う？ — AiBOX でインストール | aibox.im',
        desc: 'AI コーディングツール7本を比較。VS Code の中で動くもの、ターミナルで動くもの、AI を内蔵したエディター。どれも AiBOX でインストールできます。',
      },
      localModels: {
        title: '自分の PC で AI モデルを動かす — AiBOX でインストール | aibox.im',
        desc: 'オープンな AI モデルを自分の PC で。API キーも月額料金も不要で、データはマシンの外に出ません。まずエンジンを選び、次にそれを動かすクライアントを選びます。',
      },
      chatClients: {
        title: 'AI とチャットするなら、どのクライアント？ | aibox.im',
        desc: 'AI チャットクライアント6本を比較。日常づかいのチャット画面、メモリと MCP ツールを備えた本格的なワークスペース、ロールプレイ向けのフロントエンド。どれも AiBOX でインストールできます。',
      },
    },
    download: {
      title: 'AiBOX をダウンロード - Windows / macOS のポータブル版とチェックサム | aibox.im',
      desc: 'Windows または macOS 向けの AiBOX ポータブル版をダウンロード。インストーラーも管理者権限も不要です。バージョン、SHA-256 チェックサム、SmartScreen / Gatekeeper のガイドも掲載しています。',
    },
    faq: {
      title: 'よくあるご質問 - ターミナルなしで AI アプリを導入 | aibox.im',
      desc: '率直にお答えします。ターミナルは必要？ 安全？ 管理者権限は？ アンインストールは？ API キーはどこに保存される？ ネットワークのトラブルは？',
    },
    about: {
      title: 'AiBOX について - 独立したコミュニティプロジェクト | aibox.im',
      desc: 'AiBOX とは何で、何ではないのか。デスクトップの AI ツールを本当に動く状態まで導く、独立・オープンソースのポータブルインストーラーです。',
    },
    feedback: {
      title: 'ご意見 - GitHub Issues とメール | aibox.im',
      desc: '不具合や、終わらないインストールに遭遇しましたか？ GitHub で Issue を立てるか、hi@aibox.im までメールを。個人情報を除いた診断情報があると助かります。',
    },
    privacy: {
      title: 'プライバシー - Cookie なし、匿名の集計、キーは当方を経由しません | aibox.im',
      desc: 'AiBOX のプライバシー：Cookie は使わず、API キーはお使いのマシン内に留まり、ログもローカルのみ。匿名の利用記録が何を集めるのか、どう止めるのかまで具体的に説明します。',
    },
    gatekeeper: {
      title: 'macOS でアプリが開けない - 右クリックで開く4ステップ | aibox.im',
      desc: '「開発元を検証できません」を4ステップで解決：右クリック → 開く → プライバシーとセキュリティで許可 → 完了。なぜ起きるのか、チェックサムの確認方法も解説します。',
    },
    smartscreen: {
      title: 'Windows SmartScreen の警告 - 4ステップでインストールを続ける | aibox.im',
      desc: '「Windows によって PC が保護されました」を4ステップで：詳細情報 → 実行 → 確認 → 開く。SHA-256 の確認方法も掲載しています。',
    },
    netcheck: {
      title: 'ネットワーク自己診断 - ダウンロードが遅い、途中でネットワークエラー | aibox.im',
      desc: 'ダウンロードが遅い、インストールの途中でネットワークエラーになる。そんなときは5項目をチェック：インターネット接続、GitHub への到達性、別回線での試行、AiBOX にミラーを切り替えさせる、診断情報のエクスポート。',
    },
    openclaw: {
      title: 'OpenClaw インストールガイド 2026 - ターミナルなしで設定 | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw インストールガイド：3ステップで導入、API キーの設定は ${pathCount} 通り（${pathNames}）、システム要件とよくあるご質問も掲載しています。`,
    },
    landing: {
      title: (name: string) => `${name} のインストール・設定ガイド | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name} のインストールガイド：3ステップで設定 — ${tagline || 'システム要件、モデルの設定、よくあるご質問を1ページにまとめています。'}`,
      descShort: (raw: string) => `${raw} — システム要件、バージョン、よくあるご質問。`,
    },
  },
};

export default dictJa;
