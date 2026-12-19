// 内容页译文（download / faq / apps / landing / chrome）——Français
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.fr.ts';
import part1 from './parts/privacy.fr.ts';
import part2 from './parts/docs.fr.ts';
import part3 from './parts/feedback.fr.ts';
import part4 from './parts/smartscreen.fr.ts';
import part5 from './parts/gatekeeper.fr.ts';
import part6 from './parts/netcheck.fr.ts';
import part7 from './parts/openclaw.fr.ts';
import part9 from './parts/giveaway.fr.ts';
import part8 from './parts/collections.fr.ts';

const dict: PagesPartial = {
  download: {
    title: 'Télécharger AiBOX',
    lede: 'Un seul fichier. Double-cliquez, ça démarre — rien à installer, pas de droits administrateur, aucune modification de votre système. La première utilisation demande un code d’activation : un code débloque une machine, et vous pouvez en demander un depuis la page de retour.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 bits · portable',
      cta: 'Télécharger pour Windows',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · universel · portable',
      cta: 'Télécharger pour macOS',
      help: 'macOS refuse d’ouvrir l’application ? Lisez le guide Gatekeeper',
    },
    release: {
      heading: 'Cette version',
      version: 'Version',
      file: 'Fichier',
      size: 'Taille',
      sha: 'SHA-256',
      published: 'Publié le',
      copy: 'Copier',
      copied: 'Copié',
      checking: 'Récupération de la dernière version…',
      live: 'en direct · API GitHub',
      cached: 'en cache · 5 min',
      snapshot: 'instantané à la compilation',
      unavailable: 'Les détails de cette version ne sont pas disponibles pour le moment — le bouton ci-dessus fonctionne toujours.',
      allReleases: 'Toutes les versions sur GitHub',
      shaNote: 'Comparez cette somme avec votre fichier téléchargé. Elles doivent être identiques au caractère près — sinon, n’exécutez pas le fichier.',
    },
    gatekeeper: {
      heading: 'macOS n’ouvre pas l’application ?',
      body: 'C’est Gatekeeper qui vérifie une application qu’Apple n’a pas encore notariée. Quelques clics suffisent, sans terminal.',
      cta: 'Voir les étapes',
    },
    smartscreen: {
      heading: 'Windows affiche «éditeur inconnu» ?',
      body: 'La première fois que vous ouvrez un fichier téléchargé, Windows vous demande de vérifier. Ce n’est pas un avertissement de virus à propos d’AiBOX. Quatre clics et c’est réglé.',
      cta: 'Ouvrir le guide pas à pas',
    },
    integrity: {
      heading: 'Comment savoir si le fichier est authentique',
      body: 'Chaque fichier de version a une somme SHA-256 publique, affichée ci-dessus. AiBOX contrôle aussi chaque téléchargement par rapport au manifeste intégré avant de lancer l’installation.',
    },
    sources: {
      heading: 'Trois sources de téléchargement au choix',
      lede: 'Les trois proposent le même fichier, avec la même somme SHA-256. Commencez par GitHub ; si c’est lent ou bloqué, prenez l’une des deux autres.',
      default: 'Par défaut',
      github: 'GitHub',
      githubNote: 'Par défaut. Directement depuis notre page publique GitHub Releases.',
      zenodo: 'Zenodo',
      zenodoNote: 'Une plateforme d’archivage scientifique ouverte qui garde une copie permanente avec DOI.',
      official: 'aibox.im',
      officialNote: 'Notre propre serveur — la copie de secours hébergée sur ce site.',
    },
  },

  faq: {
    title: 'FAQ',
    lede: 'Des réponses simples aux questions que les gens se posent vraiment.',
    items: [
      {
        q: 'Dois-je taper des commandes ?',
        a: 'Non. Tout se fait à la souris : vous choisissez une application, vous suivez les étapes, vous collez votre clé API quand on vous la demande. Vous n’ouvrez jamais de terminal.',
      },
      {
        q: 'Est-ce sûr ? Est-ce que ça vole ma clé API ?',
        a: 'Votre clé est écrite directement dans le fichier de configuration de l’application, sur votre propre ordinateur, et c’est ensuite l’application qui parle directement à votre fournisseur. AiBOX ne l’envoie jamais et aucun serveur d’AiBOX n’en a besoin — nous ne pourrions pas la lire même si nous le voulions. Le téléchargement lui-même est vérifiable : chaque version publie sa somme SHA-256, et AiBOX la contrôle avant d’installer quoi que ce soit.',
      },
      {
        q: 'Faut-il des droits administrateur ?',
        a: 'Non. AiBOX est portable : pas d’installation, pas de modification du registre, pas d’invite administrateur. Il n’écrit que dans son propre dossier de données et dans les applications qu’il installe.',
      },
      {
        q: 'Comment le désinstaller ?',
        a: 'Supprimez le fichier AiBOX — c’est toute la désinstallation. Il garde ses notes dans un petit dossier de données que vous pouvez supprimer aussi. Les applications que vous avez installées se désinstallent dans chacune d’elles.',
        link: { href: '/feedback/', label: 'Quelque chose ne marche pas ? Dites-le-nous' },
      },
      {
        q: 'Où est stockée ma clé API ?',
        a: 'Dans le fichier de configuration de l’application visée, dans votre dossier utilisateur. Vous pouvez l’ouvrir, le modifier ou le supprimer quand vous voulez. AiBOX ne l’envoie jamais nulle part.',
      },
      {
        q: 'Le téléchargement est lent, ou l’installation s’arrête sur une erreur réseau',
        a: 'En général, un problème d’accès au réseau. Un auto-diagnostic de deux minutes suffit à régler la plupart des cas.',
        link: { href: '/guides/network-selfcheck/', label: 'Ouvrir l’auto-diagnostic réseau' },
      },
      {
        q: 'Windows m’avertit d’un «éditeur inconnu» — c’est grave ?',
        a: 'C’est SmartScreen qui fait son travail pour les applications non signées : Windows n’a simplement jamais vu ce fichier. Quatre clics suffisent, et la somme de contrôle ci-dessus prouve que le fichier vient de chez nous.',
        link: { href: '/guides/smartscreen/', label: 'Ouvrir le guide SmartScreen' },
      },
      {
        q: 'macOS dit qu’il «ne peut pas vérifier le développeur» — puis-je quand même l’ouvrir ?',
        a: 'Oui. C’est Gatekeeper qui vérifie une application qu’Apple n’a pas encore notariée. Faites un clic droit sur l’application dans Applications, choisissez Ouvrir, confirmez, et si ça bloque encore, autorisez-la une fois dans Confidentialité et sécurité. Il ne redemandera plus.',
        link: { href: '/guides/gatekeeper/', label: 'Ouvrir le guide Gatekeeper' },
      },
      {
        q: 'Ça fonctionne sur macOS ?',
        a: 'Oui. Une version macOS existe aussi — macOS 12 ou plus récent, sur Intel comme sur Apple Silicon, et c’est le même fichier portable : téléchargez-le, glissez-le dans Applications, c’est terminé.',
        link: { href: '/download/', label: 'Aller à la page de téléchargement' },
      },
      {
        q: 'Combien ça coûte ?',
        a: 'Le téléchargement est gratuit, mais l’activation sur une machine demande un code d’activation (un code par appareil — à demander depuis la page de retour). Sans abonnement et rien à renouveler : vous ne payez que le fournisseur du modèle derrière votre propre clé API, et rien du tout avec Ollama en local.',
      },
      {
        q: 'Puis-je utiliser le même code sur un deuxième ordinateur ?',
        a: 'Un code débloque une machine. Si vous passez à un nouvel ordinateur, écrivez-nous depuis la page de retour et nous transférons le code — vous n’avez pas à en acheter un second pour vous-même.',
        link: { href: '/feedback/', label: 'Demander le transfert' },
      },
      {
        q: 'Comment envoyer un fichier de mon téléphone vers l’ordinateur ?',
        a: 'Ouvrez Réglages → Téléphone dans AiBOX (0.1.69 et versions suivantes) : un QR code s’affiche. Scannez-le avec l’appareil photo du téléphone, ouvrez cryptokey.im dans le navigateur du téléphone, et les deux se relient sur votre propre Wi-Fi — le fichier passe directement du téléphone à l’ordinateur et ne nous est jamais envoyé.',
      },
      {
        q: 'Quelque chose a mal tourné — et maintenant ?',
        a: 'Quand AiBOX affiche une erreur, appuyez sur « Envoyer le rapport » dans cet écran : vous voyez d’abord ce qui sera envoyé, et les secrets en sont déjà retirés. Vous pouvez aussi exporter le fichier de diagnostic et nous l’envoyer par e-mail. Une personne lit vraiment ces messages.',
        link: { href: '/feedback/', label: 'Comment signaler un problème' },
      },
    ],
  },

  apps: {
    title: 'Catalogue d’applications',
    lede: 'Tout ce qu’AiBOX peut installer pour vous — difficulté, plateformes et état en un coup d’œil.',
    sourceLive: 'en direct · depuis le registry',
    sourceFallback: 'espace réservé · registry injoignable',
    sourceNote: 'Les données viennent du registry public GitHub (aibox-registry) et sont revérifiées chaque jour.',
    empty: 'Aucune application publiée pour l’instant — le registry est encore en cours de remplissage.',
    viewGuide: 'Voir le guide',
    categories: {
      coding: 'Assistants de code',
      chat: 'Clients de chat',
      'local-llm': 'Modèles locaux',
      'local-server': 'Serveur local',
      audio: 'Audio',
      video: 'Vidéo',
      'image-tool': 'Outils d’image',
      notes: 'Notes de réunion',
      translate: 'Traduction',
      knowledge: 'Savoirs et notes',
      media: 'Média et création',
      agent: 'Agents et passerelles',
      devtool: 'Outils de développement',
      automation: 'Automatisation',
      productivity: 'Productivité',
      utility: 'Utilitaires',
      other: 'Autres',
    },
    searchPlaceholder: 'Rechercher une application — nom ou catégorie…',
    noMatches: 'Aucun résultat — essayez un autre mot, ou effacez la recherche.',
    clear: 'Effacer',
    ctaH: 'Une application à installer ?',
    cta: 'Télécharger AiBOX',
  },

  landing: {
    hero: {
      eyebrow: 'Guide d’application',
      cta: 'Télécharger AiBOX',
      jumpReq: 'Configuration requise',
      jumpGuide: 'Guide d’installation',
      back: 'Retour au catalogue',
      iconNote: 'icône issue du registry',
    },
    requirements: {
      heading: 'Configuration requise',
      nodeH: 'Versions de Node.js',
      bundledH: 'Aucun environnement à installer',
      bundled: 'Cette application embarque tout ce qu’il lui faut — aucun Node.js, Python ou autre environnement à installer.',
      rec: 'Recommandé',
      ok: 'Compatible',
      bad: 'Non compatible',
      nodeNote: 'Il vous manque, ou il est trop ancien ? AiBOX installe un Node.js compatible à côté et ne touche pas à celui que vous avez déjà.',
      osH: 'Plateformes',
      dataH: 'Configuration et données',
      configH: 'Fichier de configuration',
      dataNote: 'Tout reste sur votre ordinateur — rien n’est envoyé. Pour désinstaller, supprimez ces dossiers.',
      updatedH: 'Données du registry mises à jour',
      placeholder: 'espace réservé · registry injoignable',
    },
    install: {
      heading: 'Installer en trois étapes',
      steps: [
        {
          t: 'Installer AiBOX',
          d: 'Un seul fichier portable pour Windows et macOS. Double-cliquez, ça démarre — pas d’installation, pas de droits administrateur. La première utilisation demande un code d’activation : un code débloque une machine, et vous pouvez en demander un depuis la page de retour.',
          cta: 'Aller au téléchargement',
        },
        {
          t: 'Choisir {name}',
          d: 'Ouvrez le catalogue d’applications d’AiBOX, trouvez {name} et cliquez sur Installer. AiBOX regarde ce que votre machine a déjà et n’installe que ce qui manque.',
          cta: '',
        },
        {
          t: 'Suivre l’assistant',
          d: 'AiBOX contrôle le téléchargement. Si l’assistant de bureau propose une configuration pour votre application, votre système et votre fournisseur, vérifiez-la et validez-la sur place. Pour une configuration manuelle, suivez le guide et saisissez les identifiants dans l’application. Testez la connexion dans l’application une fois terminé.',
          cta: '',
        },
      ],
      done: 'Installé jusqu’à ce que ça marche.',
      manual: 'Vous préférez faire à la main ? Le guide complet est juste en dessous.',
      manualCta: 'Lire le guide',
    },
    guide: {
      heading: 'Guide d’installation',
      lede: 'Les mêmes étapes à l’écrit — avancez à votre rythme.',
      empty: 'Le guide écrit de cette application est encore en préparation. Les trois étapes ci-dessus suffisent déjà à la faire tourner.',
    },
    providers: {
      heading: 'Modèle et clé API',
      lede: 'Retrouvez ici les fournisseurs disponibles. Utilisez l’assistant de bureau quand il propose une configuration adaptée à votre cas, ou suivez le guide de l’application pour configurer en local.',
      local: 'Modèle local — aucune clé API nécessaire.',
      oauth: 'Connectez-vous plutôt avec votre compte — aucune clé à copier.',
      apiKey: 'Il vous faut une clé API du fournisseur.',
      getKey: 'Obtenir une clé',
      sharedWith: 'La même clé sert aussi à {count} autres applications ici.',
      writtenTo: 'Chemin de configuration indiqué par le catalogue',
      tokensHubsDesc: 'API compatible OpenAI et Anthropic — une clé pour 49 modèles, crédits à l’usage.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Abonnement Claude',
        ollama: 'Ollama (local)',
        'openai-compatible': 'Tout service compatible OpenAI',
        'nous-portal': 'Nous Portal',
        custom: 'Point d’accès personnalisé',
      },
    },
    faq: {
      heading: 'Questions fréquentes',
      items: [
        {
          q: 'Sur quelles plateformes fonctionne {name} ?',
          a: 'Fonctionne sur {platforms} — installez-le avec AiBOX sur n’importe laquelle.',
        },
        {
          q: 'Installer {name}, c’est difficile ?',
          a: 'Difficulté {difficulty} sur 5. AiBOX s’occupe du téléchargement et de la mise en place ; vous, vous suivez l’assistant et collez une clé si l’application en demande une.',
        },
        {
          q: 'Où {name} garde-t-il mes données ?',
          a: 'Tout reste sur votre machine : {dataPaths}. Pour désinstaller, supprimez ces dossiers — rien n’est jamais envoyé.',
        },
        {
          q: 'Quelque chose ne marche pas ?',
          a: 'Une étape obsolète, une erreur incompréhensible, une faute de frappe — dites-le-nous et nous corrigerons cette page.',
          link: { href: '/feedback/', label: 'Signaler un problème' },
        },
      ],
    },
    changelog: {
      heading: 'Version et mises à jour',
      versionH: 'Version actuelle',
      updatedH: 'Données du registry mises à jour',
      upstreamH: 'Projets en amont',
      dailyNote: 'Les numéros de version sont revérifiés par notre sonde toutes les 6 heures — quand l’amont publie une nouvelle version, cette page suit.',
      liveNew: 'version plus récente · à l’instant',
      liveNote: 'Données de la page compilées le {stamp} ; ouvrir cette page revérifie la dernière version dans votre navigateur.',
      unknown: 'indisponible',
    },
    feedback: {
      heading: 'Une question, un souci ?',
      body: 'Une étape fausse, une erreur incompréhensible, une faute de frappe — passez par la page de retour ou écrivez un e-mail, et quelqu’un regardera.',
      cta: 'Ouvrir la page de retour',
    },
  },

  chrome: {
    skip: 'Aller au contenu',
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
