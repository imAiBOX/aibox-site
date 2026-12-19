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
    free: '無料配布',
    faq: 'よくあるご質問',
    about: 'AiBOX について',
    feedback: 'ご意見',
    privacy: 'プライバシー',
  },
  hero: {
    title: '動くようになるまで、入れてくれる。',
    lede: 'ほとんどの AI ツールが渡してくるのは、ターミナルを日常的に使っている人向けに書かれた解説です。AiBOX はその部分を代わりにやります。パソコンの状態を読み、足りないものを順番に入れ、API キーを書き込み、アプリが本当に応答するまで手を止めません。',
    cta: 'AiBOX をダウンロード',
    ctaHint: 'Windows 10/11 · macOS 12+ · ポータブル、管理者権限不要、登録不要',
    secondary: 'アプリカタログを見る',
    logoAlt: 'AiBOX.im のロゴ — AiBOX.im のワードマークの上にピクセル調のロボットの顔',
  },
  shots: {
    title: '実際の画面はこんな感じです。',
    lede: 'macOS 上の AiBOX 0.1.73 のスクリーンショットを 2 枚、加工なしで掲載しています。同じ画面は Windows 版にもあります。',
    catalogAlt: 'AiBOX の「アプリを選ぶ」画面：検索ボックス、件数付きのカテゴリーフィルター、上部に「44 個のアプリ」の表示があり、1 つのアクティベーションコードですべて解除できます。',
    catalogCap: 'アプリを選ぶ。カテゴリーごとに件数が表示され、1 つのアクティベーションコードでカタログ全体が使えます。',
    netsecAlt: 'macOS 上の AiBOX 設定 › ネットワークとセキュリティ画面：4 行のチェックで DNS 解決の失敗を知らせ、下に「自動に戻す（推奨）」と「パブリック DNS を使う」ボタンがあります。',
    netsecCap: '設定 › ネットワークとセキュリティ。4 行でどこが詰まっているかを示し、プロキシツールが DNS を書き換えたときはワンクリックで自動取得に戻せます。',
  },
  steps: {
    title: '4つの手順、それだけです。',
    items: [
      {
        t: 'AiBOX をダウンロード',
        d: '各プラットフォームにつきポータブルなファイルが1つ。ダブルクリックで起動します。インストーラーも管理者の確認もありません。',
      },
      {
        t: '一度だけ有効化',
        d: '有効化コード 1 つで 1 台のマシンが使えるようになります。一度貼り付ければ終わり。アカウントも、サブスクリプションも、あとから更新するものもありません。',
      },
      {
        t: 'アプリを選ぶ',
        d: 'カタログから選ぶだけ。AiBOX は、何かに手を付ける前に、この PC に何が入っているかを確認します。',
      },
      {
        t: '画面の指示に従う',
        d: '順番どおりにインストールし、API キーも書き込み、アプリが本当に応答するまで完了にはしません。',
      },
    ],
    done: '完了',
  },
  why: {
    title: 'なぜ解説どおりに自分で入れないのか',
    lede: '解説はどれも、すでに環境が整ったパソコンを前提に書かれています。実際に人がつまずくのは、ほぼこの 3 か所。そこを AiBOX が代わりにやります。',
    cards: [
      {
        h: '解説は「準備できた PC」を前提にしている',
        p: 'どの実行環境の、どのバージョンを、どこに入れて、環境変数をどう書くのか。古い版がすでに入っていたら？ AiBOX はまずパソコンの状態を読み、足りないところだけを入れます。いま使っている Node、Python、Git はそのままです。',
      },
      {
        h: '緑のチェックマークは「動く」という意味ではない',
        p: 'AiBOX は、設定したばかりのアプリに実際にリクエストを送り、返事が来てはじめて完了とします。返事が来なければ、どの手順で止まったかを日常の言葉で伝えます。ログを自分で読む必要はありません。',
      },
      {
        h: '本当に壊れたときの報告は、ワンクリック',
        p: 'バージョン、手順、エラーコード。送る前に全文が目に入ります。当方に届くのは「動きません」ではなく具体的な情報です。人が読んで、直したものを次のビルドに入れます。',
      },
    ],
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
      lede: '編集部のおすすめを優先し、未設定の場合は実際のダウンロード数とインストール数で並べ替えます。',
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
    note: 'アカウントは不要です。追跡用の Cookie も使いません。',
    copy: '© 2026 AiBOX.im · カタログデータは GitHub から取得し、ページは静的 HTML で生成しています。',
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
      desc: 'AiBOX とは何で、何ではないのか。独立したコミュニティ製のポータブルインストーラーで、デスクトップの AI ツールを本当に動く状態にし、各リリースのチェックサムも公開しています。',
    },
    feedback: {
      title: 'ご意見 - メールとクライアントのワンクリック報告 | aibox.im',
      desc: '不具合や、終わらないインストールに遭遇しましたか？ クライアントのワンクリック報告を使うか、hi@aibox.im までメールを。個人情報を除いた診断情報があると助かります。',
    },
    giveaway: {
      title: "有効化コード無料ドロップ | aibox.im",
      desc: "毎回限定数の有効化コードを配布します。人の確認を通過してボタンを押すと、当たった人にだけコードが表示されます。先着順です。",
    },
    privacy: {
      title: 'プライバシー - Cookie なし、アカウント不要、キーは当方を経由しません | aibox.im',
      desc: 'AiBOX のプライバシー：Cookie は使わず、アカウントも不要、API キーはお使いのマシン内に留まり、ログもローカルのみ。ここにはあなたを特定できるものは何もありません。',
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
