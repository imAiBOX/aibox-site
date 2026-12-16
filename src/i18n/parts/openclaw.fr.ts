// 内容页片段：openclaw · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'Guide de l’application',
      lede: 'OpenClaw relie les grands modèles à vos messageries : Telegram, WhatsApp et d’autres. AiBOX l’installe et remplit votre clé.',
      cta: 'Télécharger AiBOX',
      jumpReq: 'Configuration requise',
      jumpConfig: 'Réglage de la clé',
      back: 'Retour au catalogue',
      alt: 'Logo homard d’OpenClaw',
    },
    requirements: {
      heading: 'Configuration requise',
      nodeH: 'Node.js (le moteur sur lequel tourne OpenClaw)',
      rec: 'Recommandé',
      ok: 'Compatible',
      bad: 'Non compatible avec OpenClaw',
      nodeNote: 'Votre Node est trop ancien ? AiBOX installe une version récente compatible à côté et ne touche pas à celui que vous avez déjà.',
      osH: 'Systèmes',
      placeholder: 'bientôt · catalogue indisponible',
    },
    install: {
      heading: 'Installer en trois étapes',
      steps: [
        {
          t: 'Installer AiBOX',
          d: 'Un seul fichier portable pour Windows et macOS. Double-cliquez, ça démarre — sans installateur ni droits d’administrateur.',
          cta: 'Aller au téléchargement',
        },
        { t: 'Choisir OpenClaw', d: 'AiBOX regarde ce que votre machine a déjà, puis installe ce qui manque — dans l’ordre, automatiquement.', cta: '' },
        { t: 'Suivre l’assistant', d: 'Il remplit votre clé API, écrit le fichier de configuration et envoie un vrai message de test. Vous ne faites que cliquer.', cta: '' },
      ],
      done: 'Installé quand ça marche.',
    },
    config: {
      heading: 'Réglage de la clé API — {count} possibilités',
      lede: 'Une clé API (un long mot de passe qui prouve que la demande vient bien de vous) permet à OpenClaw de parler à un fournisseur de modèles. Choisissez la solution qui vous convient.',
      autoNote: 'En installant depuis AiBOX, cette étape se fait toute seule. Cette page est pour celles et ceux qui veulent la faire à la main.',
      safetyH: 'Trois règles pour votre clé',
      safety: [
        'Ne l’envoyez à personne — aucun service d’assistance n’a besoin de votre clé.',
        'Masquez-la dans les captures d’écran et les discussions.',
        'Si elle fuite, révoquez-la dans l’espace client du fournisseur et créez-en une nouvelle.',
      ],
      writeH: 'Où la clé est écrite',
      writeNote: 'Dans le fichier de configuration propre à OpenClaw, dans votre dossier utilisateur. AiBOX en fait une copie avant d’écrire et garde vos autres réglages.',
      getKeyH: 'Comment obtenir une clé',
      sharedWith: 'La même clé sert aussi à {count} autres applications ici.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Recommandé',
          rebate: 'Mention d’affiliation : si vous vous inscrivez via notre lien, nous pouvons toucher une commission — cela ne change jamais le prix que vous payez.',
          why: 'Une seule clé pour tous les modèles, et les cartes en yuans sont acceptées. Le choix par défaut pour débuter.',
          steps: ['Ouvrez openrouter.ai/keys et connectez-vous.', 'Ajoutez un petit montant — les cartes en yuans sont acceptées.', 'Cliquez sur « Create Key » et copiez la suite affichée.'],
          keyHint: 'Commence par sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'L’API officielle de Claude — la voie directe, chez son créateur.',
          steps: ['Ouvrez console.anthropic.com et inscrivez-vous ou connectez-vous.', 'Ajoutez du crédit dans Paramètres → Billing.', 'Ouvrez Paramètres → Keys et cliquez sur « Create Key ».'],
          keyHint: 'Commence par sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'L’API officielle d’OpenAI pour les modèles GPT.',
          steps: ['Ouvrez platform.openai.com et inscrivez-vous ou connectez-vous.', 'Ajoutez du crédit — une carte bancaire est nécessaire.', 'Ouvrez API keys et cliquez sur « Create new secret key ».'],
          keyHint: 'Commence par sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Un compte Google suffit, et il y a un quota gratuit pour essayer.',
          steps: ['Ouvrez aistudio.google.com et connectez-vous avec votre compte Google.', 'Cliquez sur « Create API key ».', 'Copiez la suite affichée.'],
          keyHint: 'Commence par AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Abonnement Claude',
          tag: '',
          rebate: '',
          why: 'Vous payez déjà Claude ? Réutilisez votre abonnement — pas de clé à copier, vous vous connectez simplement.',
          steps: ['Choisissez l’option de connexion Claude dans l’assistant.', 'Connectez-vous avec votre compte Claude et autorisez l’accès.', 'C’est fait — votre quota d’abonnement sert, sans rien acheter de plus.'],
          keyHint: 'Pas de clé — vous vous connectez',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Ollama en local',
          tag: '',
          rebate: '',
          why: 'Fonctionne entièrement hors ligne et gratuitement sur votre machine. Il faut 8 Go de mémoire ou plus, et le téléchargement du modèle prend un moment.',
          steps: ['Installez Ollama depuis ollama.com/download.', 'Téléchargez un petit modèle (l’assistant en propose un).', 'Faites pointer OpenClaw vers l’adresse locale http://127.0.0.1:11434.'],
          keyHint: 'Aucune clé nécessaire',
          note: 'AiBOX ne prend pas encore cette solution en charge — pour l’instant, configurez-la à la main.',
        },
      ],
      tokensHubsPath: {
        tag: 'Recommandé',
        why: 'Une clé pour 49 modèles : Claude, GPT, Gemini et d’autres — un relais compatible OpenAI et Anthropic, à base de crédit, rechargeable en USDT, WeChat ou Alipay.',
        steps: [
          'Inscrivez-vous ou connectez-vous sur tokenshubs.com/login.',
          'Rechargez sur la page Recharge — USDT (TRC20), WeChat et Alipay acceptés.',
          'Ouvrez la page API keys, cliquez sur « New key » et copiez la suite qui commence par sk-TH-.',
        ],
        keyHint: 'Commence par sk-TH-…',
      },
    },
    faq: {
      heading: 'Questions fréquentes',
      items: [
        {
          q: 'Faut-il taper des commandes ?',
          a: 'Non. AiBOX ne fonctionne qu’avec des boutons et des clics : choisissez OpenClaw, suivez les écrans, collez votre clé quand on vous la demande. Vous n’ouvrez jamais de terminal.',
        },
        {
          q: 'OpenClaw est-il gratuit ?',
          a: 'OpenClaw lui-même est gratuit et open source — vous pouvez aussi l’installer vous-même. L’installer via AiBOX demande en revanche un code d’activation AiBOX, car c’est le code qui déverrouille l’installateur.',
        },
        {
          q: 'Où est rangée ma clé API ?',
          a: 'Dans le fichier de configuration d’OpenClaw, sur votre propre ordinateur (~/.config/openclaw/openclaw.json5). Elle ne passe jamais par nous — nous n’avons aucun serveur qui pourrait la voir.',
        },
        {
          q: 'Mon Node.js est trop ancien — AiBOX va-t-il modifier mon système ?',
          a: 'AiBOX installe une version récente compatible à côté de la vôtre. Le Node que vous avez déjà reste intact.',
        },
        {
          q: 'Est-ce que ça marche sur macOS ?',
          a: 'OpenClaw tourne sur Windows et macOS, et AiBOX aussi. Choisissez votre système sur la page de téléchargement — le fichier macOS demande macOS 12 ou plus récent.',
          link: { href: '/download/', label: 'Aller à la page de téléchargement' },
        },
        {
          q: 'Windows dit « éditeur inconnu » — c’est grave ?',
          a: 'C’est SmartScreen qui fait son travail pour les applications non signées : Windows n’a simplement jamais vu ce fichier. Quatre clics et c’est réglé.',
          link: { href: '/guides/smartscreen/', label: 'Ouvrir le guide SmartScreen' },
        },
      ],
    },
    changelog: {
      heading: 'Versions et mises à jour',
      versionH: 'Version actuelle',
      updatedH: 'Données du catalogue mises à jour',
      upstreamH: 'Projets d’origine',
      dailyNote: 'La version et les empreintes sont revérifiées automatiquement toutes les 6 heures — quand le projet d’origine publie du nouveau, cette page suit.',
      releases: 'Publications d’origine',
      unknown: 'indisponible',
    },
    feedback: {
      heading: 'Quelque chose ne va pas ?',
      body: 'Une étape cassée, un message d’erreur, une faute — passez par la page de retour ou écrivez un e-mail, et un humain le lira.',
      cta: 'Ouvrir la page de retour',
    },
  },
};
export default part;
