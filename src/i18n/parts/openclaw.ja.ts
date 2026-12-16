// 内容页片段：openclaw · 日本語（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'アプリガイド',
      lede: 'OpenClaw は大きなモデルを Telegram や WhatsApp などのチャットにつなぎます。AiBOX がインストールし、キーの記入まで行います。',
      cta: 'AiBOX をダウンロード',
      jumpReq: '動作環境',
      jumpConfig: 'キーの設定',
      back: 'アプリ一覧に戻る',
      alt: 'OpenClaw のロブスターマーク',
    },
    requirements: {
      heading: '動作環境',
      nodeH: 'Node.js（OpenClaw が動く土台）',
      rec: '推奨',
      ok: '対応',
      bad: 'OpenClaw は非対応',
      nodeNote: 'Node が古すぎても大丈夫です。AiBOX が対応した新しい Node を入れてくれ、いま使っている Node には手を加えません。',
      osH: '対応 OS',
      placeholder: '準備中 · アプリ一覧を取得できません',
    },
    install: {
      heading: '3 ステップでインストール',
      steps: [
        {
          t: 'AiBOX をインストール',
          d: 'Windows と macOS で使えるポータブルな 1 ファイルです。ダブルクリックで起動し、インストーラーも管理者権限も要りません。',
          cta: 'ダウンロードへ',
        },
        { t: 'OpenClaw を選ぶ', d: 'AiBOX がパソコンの状態を確認し、足りないものを順番に自動で入れます。', cta: '' },
        { t: '画面の案内に従う', d: 'APIキーを記入し、設定ファイルを書き、実際にテスト送信します。クリックするだけです。', cta: '' },
      ],
      done: '動くまでがインストールです。',
    },
    config: {
      heading: 'APIキーの設定 — {count} 通り',
      lede: 'APIキー（依頼が本当にあなたからのものだと示す長いパスワード）があると、OpenClaw はモデルの提供元とやり取りできます。自分に合う方法をひとつ選んでください。',
      autoNote: 'AiBOX からインストールすると、この手順は自動で終わります。このページは、手作業でやりたい人向けです。',
      safetyH: 'キーを守る 3 つの約束',
      safety: [
        '誰にも渡さない — サポートでもキーを聞くことはありません。',
        'スクリーンショットやチャットでは隠す。',
        '漏れたと思ったら、提供元の画面で無効にし、新しく作り直す。',
      ],
      writeH: 'キーが書き込まれる場所',
      writeNote: 'OpenClaw 自身の設定ファイルで、あなたのユーザーフォルダーの中にあります。AiBOX は書き込む前にバックアップし、ほかの設定はそのまま残します。',
      getKeyH: 'キーの入手方法',
      sharedWith: '同じキーは、ここにある他の {count} 個のアプリでも使えます。',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: '推奨',
          rebate: 'アフィリエイトの開示：当サイトのリンクから登録された場合、私たちに紹介料が入ることがあります。あなたが支払う金額は変わりません。',
          why: 'キー 1 本でどのモデルにもつながり、人民元のカードでも入金できます。はじめての人にはこれがおすすめです。',
          steps: ['openrouter.ai/keys を開いてログインします。', '少額を入金します。人民元のカードが使えます。', '「Create Key」を押し、表示された文字列をコピーします。'],
          keyHint: 'sk-or-v1-… で始まる文字列',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic（Claude）',
          tag: '',
          rebate: '',
          why: 'Claude の公式 API です。開発元から直接使うルートです。',
          steps: ['console.anthropic.com を開いて登録するかログインします。', '設定 → Billing でクレジットを追加します。', '設定 → Keys を開き、「Create Key」を押します。'],
          keyHint: 'sk-ant-… で始まる文字列',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'GPT モデル向けの OpenAI 公式 API です。',
          steps: ['platform.openai.com を開いて登録するかログインします。', 'クレジットを追加します。支払い用のカードが必要です。', 'API keys を開き、「Create new secret key」を押します。'],
          keyHint: 'sk-… で始まる文字列',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Google アカウントがあれば使えます。試せる無料枠もあります。',
          steps: ['aistudio.google.com を開き、Google アカウントでログインします。', '「Create API key」を押します。', '表示された文字列をコピーします。'],
          keyHint: 'AIza… で始まる文字列',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude のサブスクリプション',
          tag: '',
          rebate: '',
          why: 'Claude をすでに契約しているなら、そのまま使えます。キーをコピーする必要はなく、ログインするだけです。',
          steps: ['画面の案内で Claude のログイン方法を選びます。', 'Claude アカウントでログインし、アクセスを許可します。', 'これで完了です。契約している範囲が使われ、追加で買うものはありません。'],
          keyHint: 'キーは不要 — ログインして使います',
          note: '',
        },
        {
          id: 'ollama',
          name: 'ローカルの Ollama',
          tag: '',
          rebate: '',
          why: '自分のパソコンだけで、無料・オフラインで動きます。メモリ 8GB 以上が必要で、モデルのダウンロードには少し時間がかかります。',
          steps: ['ollama.com/download から Ollama をインストールします。', '小さいモデルをダウンロードします（案内が候補を出します）。', 'OpenClaw の接続先を http://127.0.0.1:11434 にします。'],
          keyHint: 'キーは不要です',
          note: 'この方法は AiBOX ではまだ自動化していません。いまは手作業で設定してください。',
        },
      ],
      tokensHubsPath: {
        tag: '推奨',
        why: 'キー 1 本で Claude、GPT、Gemini など 49 のモデルを使えます。OpenAI と Anthropic の形式に対応した中継サービスで、クレジット制、USDT／WeChat／Alipay で入金できます。',
        steps: [
          'tokenshubs.com/login で登録するかログインします。',
          'Recharge ページで入金します。USDT（TRC20）、WeChat、Alipay が使えます。',
          'API keys ページを開き、「New key」を押して、sk-TH- で始まる文字列をコピーします。',
        ],
        keyHint: 'sk-TH-… で始まる文字列',
      },
    },
    faq: {
      heading: 'よくある質問',
      items: [
        {
          q: 'コマンドを打つ必要はありますか？',
          a: 'いいえ。AiBOX はボタンとクリックだけです。OpenClaw を選び、案内に従い、聞かれたらキーを貼るだけ。ターミナルは開きません。',
        },
        {
          q: 'OpenClaw は無料ですか？',
          a: 'OpenClaw 自体は無料のオープンソースで、ご自分で入れることもできます。AiBOX 経由で入れる場合は AiBOX の有効化コードが必要です（コードが解錠するのはインストーラーだからです）。',
        },
        {
          q: 'APIキーはどこに保存されますか？',
          a: 'あなたのパソコンの中、OpenClaw 自身の設定ファイル（~/.config/openclaw/openclaw.json5）に保存されます。私たちのところは通りません。キーが見えるサーバーは動かしていません。',
        },
        {
          q: 'Node.js が古いのですが、パソコンの設定は変えられますか？',
          a: 'AiBOX は対応した新しい Node を、いまの Node の隣に入れます。いま使っている Node はそのまま残ります。',
        },
        {
          q: 'macOS でも使えますか？',
          a: 'OpenClaw も AiBOX も Windows と macOS で動きます。ダウンロードページでお使いの OS を選んでください。macOS のファイルは macOS 12 以降が必要です。',
          link: { href: '/download/', label: 'ダウンロードページへ' },
        },
        {
          q: 'Windows に「不明な発行元」と出ました。問題ありますか？',
          a: '署名のないアプリに対して SmartScreen が仕事をしているだけです。Windows がこのファイルをまだ見たことがない、という意味です。4 回クリックすれば先に進めます。',
          link: { href: '/guides/smartscreen/', label: 'SmartScreen の案内を開く' },
        },
      ],
    },
    changelog: {
      heading: 'バージョンと更新',
      versionH: '現在のバージョン',
      updatedH: 'アプリ情報の更新日',
      upstreamH: '上流のプロジェクト',
      dailyNote: 'バージョンとチェックサムは 6 時間ごとに自動で確認しています。上流が新しい版を出せば、このページもそれに合わせて更新されます。',
      releases: '上流のリリース',
      unknown: '取得できません',
    },
    feedback: {
      heading: 'うまくいきませんか？',
      body: '手順が違う、エラーが出る、誤字がある — フィードバックページを見るかメールを送ってください。人が読んで対応します。',
      cta: 'フィードバックページを開く',
    },
  },
};
export default part;
