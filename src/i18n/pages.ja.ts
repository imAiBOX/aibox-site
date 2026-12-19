// 内容页译文（download / faq / apps / landing / chrome）——日本語
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.ja.ts';
import part1 from './parts/privacy.ja.ts';
import part2 from './parts/docs.ja.ts';
import part3 from './parts/feedback.ja.ts';
import part4 from './parts/smartscreen.ja.ts';
import part5 from './parts/gatekeeper.ja.ts';
import part6 from './parts/netcheck.ja.ts';
import part7 from './parts/openclaw.ja.ts';
import part9 from './parts/giveaway.ja.ts';
import part8 from './parts/collections.ja.ts';

const dict: PagesPartial = {
  download: {
    title: 'AiBOX をダウンロード',
    lede: 'ファイルは 1 つだけ。ダブルクリックすればすぐ動きます。インストールも、管理者権限も、システムの変更もありません。初回起動時に有効化コードが 1 つ必要です。1 コードで 1 台のマシンが使えるようになり、コードはフィードバックページから申請できます。',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 ビット · ポータブル',
      cta: 'Windows 版をダウンロード',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · ポータブル',
      cta: 'macOS 版をダウンロード',
      help: 'macOS で開けないときは、Gatekeeper のガイドへ',
    },
    release: {
      heading: 'このリリース',
      version: 'バージョン',
      file: 'ファイル',
      size: 'サイズ',
      sha: 'SHA-256',
      published: '公開日',
      copy: 'コピー',
      copied: 'コピーしました',
      checking: '最新のリリースを取得しています…',
      live: 'ライブ · GitHub API',
      cached: 'キャッシュ · 5 分',
      snapshot: 'ビルド時点のスナップショット',
      unavailable: 'いまはリリース情報を取得できません。上のダウンロードボタンはそのまま使えます。',
      allReleases: 'GitHub のすべてのリリース',
      shaNote: 'ダウンロードしたファイルと照らし合わせてください。完全に一致していない場合は、そのファイルを実行しないでください。',
    },
    gatekeeper: {
      heading: 'macOS でアプリが開けない？',
      body: 'Apple の公証を受けていないアプリを Gatekeeper が確認しているだけです。数回クリックすれば開けます。コマンド入力は不要です。',
      cta: '手順を見る',
    },
    smartscreen: {
      heading: 'Windows に「不明な発行元」と出ましたか？',
      body: 'ネットからダウンロードしたファイルを初めて実行するとき、Windows は念のため確認を求めます。AiBOX がウイルスだという警告ではありません。4 回クリックすれば通れます。',
      cta: '手順を画像付きで見る',
    },
    integrity: {
      heading: '本物のファイルか確かめる方法',
      body: '公開するファイルにはすべて SHA-256 チェックサムを用意し、本ページ上部に掲載しています。AiBOX も、インストール前にアプリ内のマニフェストと照らし合わせてダウンロードのたびに自動で検証します。',
    },
    sources: {
      heading: 'ダウンロード先は 3 か所',
      lede: '3 か所とも同じファイル、同じ SHA-256 を配信しています。まずは GitHub をご利用ください。遅い場合や開けない場合は、残り 2 か所からお選びください。',
      default: 'デフォルト',
      github: 'GitHub',
      githubNote: 'デフォルトの配布元：私たちが公開している GitHub Releases ページから直接お届けします。',
      zenodo: 'Zenodo',
      zenodoNote: 'オープンサイエンス向けのアーカイブで、DOI 付きの恒久的なコピーを保管しています。',
      official: 'aibox.im',
      officialNote: 'このサイトのサーバーにある予備のコピーです。',
    },
  },

  faq: {
    title: 'よくあるご質問',
    lede: '実際によく聞かれることに、飾らない言葉でお答えします。',
    items: [
      {
        q: 'コマンドを打つ必要はありますか？',
        a: 'いいえ。すべてボタンとクリックだけです。アプリを選び、案内に沿って進み、API キーを聞かれたら貼り付けるだけ。ターミナルを開くことはありません。',
      },
      {
        q: '安全ですか？API キーを盗まれたりしませんか？',
        a: 'キーは、お使いのパソコン上にあるそのアプリ自身の設定ファイルへ直接書き込まれ、そのあとはアプリが提供元と直接やり取りします。AiBOX がアップロードすることはなく、AiBOX 側のサーバーも必要としません。見たくても見られない仕組みです。ダウンロード自体は検証できます。各リリースが SHA-256 チェックサムを公開しており、AiBOX は何かをインストールする前にそれを照合します。',
      },
      {
        q: '管理者権限は必要ですか？',
        a: '不要です。AiBOX はポータブル版で、インストーラーもレジストリの変更も管理者の確認もありません。書き込むのは自分自身のデータフォルダーと、セットアップするアプリだけです。',
      },
      {
        q: 'アンインストールはどうすればいいですか？',
        a: 'AiBOX のファイルを削除すれば、それで終わりです。メモを置いている小さなデータフォルダーも一緒に削除できます。入れたアプリの削除は、それぞれのアプリの中で行います。',
        link: { href: '/feedback/', label: '壊れたところがありましたか？教えてください' },
      },
      {
        q: 'API キーはどこに保存されますか？',
        a: '対象アプリの設定ファイル、つまりあなたのユーザーフォルダーの中です。いつでも開いて、書き換えて、削除できます。AiBOX がどこかへ送信することはありません。',
      },
      {
        q: 'ダウンロードが遅い／インストールがネットワークエラーで止まる',
        a: '多くはネットワークの到達性の問題です。2 分ほどで終わる自己診断を用意しています。ほとんどの場合はそれで解決します。',
        link: { href: '/guides/network-selfcheck/', label: 'ネットワーク自己診断を開く' },
      },
      {
        q: 'Windows に「不明な発行元」と出ました。まずいですか？',
        a: '署名のないアプリに対して SmartScreen がしている、いつもの確認です。Windows がこのファイルをまだ見たことがない、というだけのことです。4 回クリックすれば先へ進めますし、上のチェックサムで当方のファイルだと確かめられます。',
        link: { href: '/guides/smartscreen/', label: 'SmartScreen のガイドを開く' },
      },
      {
        q: 'macOS に「開発元を検証できません」と出ました。開けますか？',
        a: '開けます。Apple の公証を受けていないアプリを Gatekeeper が確認しているだけです。「アプリケーション」で右クリックして「開く」を選び、確認します。それでも止められる場合は、「システム設定」の「プライバシーとセキュリティ」で一度だけ許可してください。次からは聞かれません。',
        link: { href: '/guides/gatekeeper/', label: 'Gatekeeper のガイドを開く' },
      },
      {
        q: 'macOS でも使えますか？',
        a: '使えます。macOS 版も用意しています。macOS 12 以降、Intel でも Apple Silicon でも動き、同じポータブルファイルです。ダウンロードして「アプリケーション」にドラッグすれば完了です。',
        link: { href: '/download/', label: 'ダウンロードページへ' },
      },
      {
        q: '料金はかかりますか？',
        a: 'ダウンロードは無料ですが、1 台のマシンで使えるようにするには有効化コードが 1 つ必要です（1 コードにつき 1 台。フィードバックページから申請できます）。サブスクリプションも、あとから更新するものもありません。かかるのは、ご自身の API キーのモデル提供元への利用料だけで、ローカルの Ollama なら 0 円です。',
      },
      {
        q: '同じコードを 2 台目のパソコンで使えますか？',
        a: '1 つのコードで使えるのは 1 台です。新しいパソコンに移るときは、フィードバックページからご連絡ください。こちらでコードを移します。ご自身でもう 1 つ買う必要はありません。',
        link: { href: '/feedback/', label: 'コードの移行を依頼する' },
      },
      {
        q: 'スマホのファイルをパソコンに移すには？',
        a: 'AiBOX の「設定 › スマホ」（0.1.69 以降）を開くと QR コードが表示されます。スマホのカメラで読み取り、スマホのブラウザで cryptokey.im を開くと、同じ Wi-Fi の中で 2 台がつながります。ファイルはスマホからパソコンへ直接渡り、当方にアップロードされることはありません。',
      },
      {
        q: 'うまくいかないときは？',
        a: 'エラーが出たときは、その画面の「ワンクリック報告」を押してください。何が送られるかは先に全文が表示され、機密情報はすでに取り除かれています。診断情報を書き出してメールで送る、という方法でもかまいません。どれも人が読みます。',
        link: { href: '/feedback/', label: '問題の報告方法' },
      },
    ],
  },

  apps: {
    title: 'アプリカタログ',
    lede: 'AiBOX が導入できるものすべて。難易度、対応プラットフォーム、状態がひと目で分かります。',
    sourceLive: 'ライブ · registry から取得',
    sourceFallback: 'プレースホルダー · registry に接続できません',
    sourceNote: 'データは公開 GitHub リポジトリ（aibox-registry）から取得し、毎日チェックし直しています。',
    empty: '公開中のアプリはまだありません。registry を準備中です。',
    viewGuide: 'ガイドを見る',
    categories: {
      coding: 'コーディング支援',
      chat: 'チャットクライアント',
      'local-llm': 'ローカルモデル',
      'local-server': 'ローカルサーバー',
      audio: '音声',
      video: '動画',
      'image-tool': '画像ツール',
      notes: '会議メモ',
      translate: '翻訳',
      knowledge: '知識・メモ',
      media: 'メディア・制作',
      agent: 'エージェント／ゲートウェイ',
      devtool: '開発ツール',
      automation: '自動化',
      productivity: '生産性',
      utility: 'ユーティリティ',
      other: 'その他',
    },
    searchPlaceholder: 'アプリを検索 — 名前またはカテゴリ…',
    noMatches: '該当するものがありません。別のキーワードで試すか、検索をクリアしてください。',
    clear: 'クリア',
    ctaH: '入れてみたいものはありますか？',
    cta: 'AiBOX をダウンロード',
  },

  landing: {
    hero: {
      eyebrow: 'アプリガイド',
      cta: 'AiBOX をダウンロード',
      jumpReq: '動作環境',
      jumpGuide: 'インストールガイド',
      back: 'カタログに戻る',
      iconNote: 'アイコンは registry から',
    },
    requirements: {
      heading: '動作環境',
      nodeH: 'Node.js のバージョン',
      bundledH: '追加のランタイムは不要',
      bundled: 'このアプリは必要なものをすべて同梱しています。Node.js も Python も、ほかのランタイムを入れる必要はありません。',
      rec: '推奨',
      ok: '対応',
      bad: '非対応',
      nodeNote: 'お使いのものが無い、または古すぎる場合は、AiBOX が対応バージョンの Node.js を隣に入れます。いま使っているものには手を触れません。',
      osH: '対応プラットフォーム',
      dataH: '設定とデータ',
      configH: '設定ファイルの書き込み先',
      dataNote: 'データはすべてお使いのパソコンの中に留まり、どこにも送信されません。削除するときは、このフォルダーを消してください。',
      updatedH: 'registry データの更新日時',
      placeholder: 'プレースホルダー · registry に接続できません',
    },
    install: {
      heading: '3 ステップで終わります',
      steps: [
        {
          t: 'AiBOX を入れる',
          d: 'Windows と macOS に、それぞれポータブルなファイルが 1 つ。ダブルクリックで動きます。インストーラーも管理者権限もいりません。初回起動時に有効化コードが 1 つ必要です。1 コードで 1 台のマシンが使えるようになり、コードはフィードバックページから申請できます。',
          cta: 'ダウンロードへ',
        },
        {
          t: '{name} を選ぶ',
          d: 'AiBOX のアプリカタログを開き、{name} を見つけて「インストール」を押します。AiBOX はお使いのパソコンに何があるかを確認し、足りないものだけを入れます。',
          cta: '',
        },
        {
          t: 'ウィザードに従う',
          d: 'AiBOX がダウンロードを検証します。お使いのアプリ・システム・プロバイダーの構成にデスクトップのウィザードが対応していれば、そこで内容を確認して承認してください。手動で設定する場合は、ガイドに沿ってアプリ内で必要な認証情報を入力します。終わったらアプリの中で接続をテストしてください。',
          cta: '',
        },
      ],
      done: '動くようになるまで入れます。',
      manual: '手作業で入れたい場合は、すぐ下に詳しいテキストのガイドがあります。',
      manualCta: 'ガイドを読む',
    },
    guide: {
      heading: 'インストールガイド',
      lede: '同じ手順を文章にしたものです。ご自分のペースで進めてください。',
      empty: 'このアプリのテキストガイドはまだ準備中です。上の 3 ステップだけでも動くところまで行けます。',
    },
    providers: {
      heading: 'モデル / API キーの設定',
      lede: '使えるプロバイダーはここで確認できます。デスクトップのウィザードが設定に対応していればそちらを使い、手動の場合はアプリのガイドに沿って手元で設定してください。',
      local: 'ローカルモデルなので API キーは不要です。',
      oauth: 'アカウントでログインすれば済みます。キーをコピーする必要はありません。',
      apiKey: 'プロバイダーの API キーが必要です。',
      getKey: 'キーを取得',
      sharedWith: '同じキーは、ここにある別の {count} 本のアプリでも使えます。',
      writtenTo: 'カタログに記録された設定パス',
      /** TokensHubs カード説明（openrouter 対応アプリのカード先頭に挿入） */
      tokensHubsDesc: 'OpenAI / Anthropic 互換の API。キー 1 つで 49 モデル、使った分だけの前払いクレジット。',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic（Claude）',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude サブスクリプション',
        ollama: 'Ollama（ローカル）',
        'openai-compatible': 'OpenAI 互換の任意のエンドポイント',
        'nous-portal': 'Nous Portal',
        custom: 'カスタムエンドポイント',
      },
    },
    faq: {
      heading: 'よくあるご質問',
      items: [
        {
          q: '{name} はどのプラットフォームで動きますか？',
          a: '{platforms} で動きます。どれでも AiBOX から入れられます。',
        },
        {
          q: '{name} のインストールは難しいですか？',
          a: '難易度は 5 段階で {difficulty} です。ダウンロードとセットアップは AiBOX が行います。あなたがやるのは、ウィザードをクリックしていくことと、キーが必要なアプリなら貼り付けることだけです。',
        },
        {
          q: '{name} のデータはどこに保存されますか？',
          a: 'すべてお使いのパソコンの中に残ります：{dataPaths}。削除するときはこれらを消してください。どこにも送信されません。',
        },
        {
          q: 'うまく動かないときは？',
          a: '手順が古い、エラーが読めない、誤字がある——教えていただければ、このページをすぐ直します。',
          link: { href: '/feedback/', label: '問題を報告' },
        },
      ],
    },
    changelog: {
      heading: 'バージョンと更新',
      versionH: '現在のバージョン',
      updatedH: 'registry データの更新日時',
      upstreamH: '上流プロジェクト',
      dailyNote: 'バージョン番号は監視ジョブが 6 時間ごとに確認し直しています。上流が新しい版を出せば、このページもそれに追随します。',
      /** リアルタイム版：ブラウザー側で新しい版を見つけたときの小さな注記 */
      liveNew: '新しいバージョンあり · 確認済み',
      /** リアルタイム版：ビルド時刻とブラウザー再確認の説明（{stamp} はページが注入） */
      liveNote: 'このページのデータは {stamp} 時点のものです。ページを開くと、最新バージョンをブラウザーでもう一度確認します。',
      unknown: '取得できません',
    },
    feedback: {
      heading: '質問や困りごとは？',
      body: '手順が違う、エラーが分からない、誤字がある——フィードバックページを見るかメールを送ってください。誰かが見ます。',
      cta: 'フィードバックページを開く',
    },
  },

  chrome: {
    skip: '本文へスキップ',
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
