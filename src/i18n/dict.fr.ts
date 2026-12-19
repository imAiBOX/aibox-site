// Copie du site en français. Les clés manquantes sont complétées en anglais par le mergeFallback de dict.ts.
const dictFr = {
  brand: 'AiBOX.im',
  brandSub: 'Boîte à outils IA portable',
  nav: {
    home: 'Accueil',
    catalog: 'Applications',
    collections: 'Sélections',
    topicCoding: 'Outils de code IA',
    topicLocalModels: 'Faire tourner un modèle en local',
    topicChatClients: 'Clients de chat',
    download: 'Télécharger',
    free: 'Codes gratuits',
    faq: 'FAQ',
    about: 'À propos',
    feedback: 'Votre avis',
    privacy: 'Confidentialité',
  },
  hero: {
    title: 'Installé jusqu’à ce que ça marche.',
    lede: 'La plupart des outils d’IA vous laissent un tutoriel écrit pour quelqu’un qui vit déjà dans un terminal. AiBOX s’occupe de cette partie : il lit votre machine, installe dans l’ordre ce qui manque, y écrit votre clé — et continue jusqu’à ce que l’application réponde vraiment.',
    cta: 'Télécharger AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · portable, sans droits d’administrateur, sans inscription',
    secondary: 'Parcourir le catalogue',
    logoAlt: 'Logo AiBOX.im — visage de robot en pixels au-dessus du logotype AiBOX.im',
  },
  shots: {
    title: 'À quoi ça ressemble vraiment.',
    lede: 'Deux captures d’écran non retouchées d’AiBOX 0.1.73 sur macOS. La même interface est livrée sur Windows.',
    catalogAlt: 'Écran « Choisir une application » d’AiBOX : une zone de recherche, des filtres par catégorie avec leur nombre, et un en-tête indiquant 44 applications, toutes débloquées par un seul code d’activation.',
    catalogCap: 'Choisir une application. Chaque catégorie affiche un nombre en direct ; un seul code d’activation couvre tout le catalogue.',
    netsecAlt: 'AiBOX Réglages › Réseau et sécurité sur macOS : une vérification en quatre lignes signalant un échec de résolution DNS, avec en dessous les boutons « Rétablir le paramétrage automatique (recommandé) » et « Utiliser un DNS public ».',
    netsecCap: 'Réglages › Réseau et sécurité. Quatre lignes disent ce qui ne va pas ; quand un outil de proxy a modifié le DNS, un clic remet la machine en mode automatique.',
  },
  steps: {
    title: 'Quatre étapes. C’est tout.',
    items: [
      {
        t: 'Télécharger AiBOX',
        d: 'Un seul fichier portable par plateforme. Double-cliquez, ça démarre — pas de programme d’installation, pas d’invite administrateur.',
      },
      {
        t: 'L’activer une fois',
        d: 'Un code d’activation débloque une machine. Vous le collez une seule fois : pas de compte, pas d’abonnement, rien à renouveler ensuite.',
      },
      {
        t: 'Choisir une application',
        d: 'Choisissez dans le catalogue. Avant de toucher à quoi que ce soit, AiBOX regarde ce que votre machine a déjà.',
      },
      {
        t: 'Suivre les clics',
        d: 'Il installe dans l’ordre, renseigne votre clé API, et ne considère pas que c’est fini avant que l’application réponde vraiment.',
      },
    ],
    done: 'terminé',
  },
  // Pourquoi ne pas suivre le tutoriel soi-même : le point de blocage → ce que fait AiBOX
  why: {
    title: 'Pourquoi ne pas suivre le tutoriel soi-même ?',
    lede: 'Parce que chaque tutoriel est écrit pour une machine déjà prête. Voici les trois endroits où les gens bloquent vraiment — et ce qu’AiBOX fait à la place.',
    cards: [
      {
        h: 'Les tutoriels supposent la machine prête',
        p: 'Quel environnement d’exécution, quelle version, quel chemin, quelle variable — et si une ancienne version est déjà installée ? AiBOX lit d’abord la machine, repère ce qui manque et n’installe que ça. Le Node, le Python et le Git que vous utilisez déjà restent exactement comme ils sont.',
      },
      {
        h: 'Une coche verte ne veut pas dire que ça marche',
        p: 'AiBOX envoie une vraie requête à travers l’application qu’il vient de configurer, et c’est seulement là qu’il la considère finie. Si rien ne revient, il nomme l’étape qui a échoué — en mots simples, pas dans un journal technique qu’il vous faudrait décrypter.',
      },
      {
        h: 'Quand ça casse, le rapport tient en un clic',
        p: 'Version, étape, code d’erreur : vous voyez le texte complet avant que quoi que ce soit soit envoyé, et nous recevons des chiffres au lieu d’un « ça ne marche pas ». Une personne le lit, et le correctif part dans la version suivante.',
      },
    ],
  },
  catalog: {
    title: 'Catalogue d’applications',
    lede: 'Généré à la compilation depuis le dépôt public aibox-registry — la même source de données que celle lue par l’installateur.',
    sourceLive: 'en direct · depuis le registry',
    sourceFallback: 'espace réservé · registry injoignable',
    difficulty: 'Difficulté',
    platforms: 'Plateformes',
    status: 'État',
    empty: 'Aucune application publiée pour l’instant — le registry est encore en cours de remplissage.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: 'stable',
    statusPreview: 'aperçu',
    statusBuilding: 'en développement',
    statusPlanned: 'prévu',
    statusAvailable: 'disponible',
    statusReady: 'prêt',
    statusInstallable: 'installable',
  },
  home: {
    recommended: {
      title: 'Pour commencer',
      lede: "Les choix éditoriaux d'abord ; sinon, classés par téléchargements et installations réels.",
      count: (n: number) => `Ces ${n} applications pour démarrer`,
      cta: 'Voir toutes les applications',
      reasons: {
        beginnerOneKey: 'le plus simple · une clé pour plusieurs fournisseurs',
        oneKey: 'une clé pour plusieurs fournisseurs',
        beginner: 'difficulté faible — idéale pour une première installation',
        popular: 'populaire auprès des utilisateurs',
        general: 'utilisable dès l’installation',
      },
    },
    categories: {
      title: 'Parcourir par catégorie',
      lede: 'La même source de données que l’installateur. Les compteurs se mettent à jour à chaque compilation.',
      all: 'Toutes',
      jump: 'Aller à cette catégorie',
    },
    allApps: {
      title: 'Toutes les applications',
      count: (n: number) => `${n}`,
      open: 'Afficher toutes les applications',
      close: 'Masquer la liste',
      hint: 'Toutes les applications du catalogue, groupées par catégorie — tout reste dans la page pour que les liens fonctionnent sans JavaScript.',
      searchPlaceholder: 'Rechercher dans toutes les applications — nom ou catégorie…',
      noMatches: 'Aucun résultat — essayez un autre mot, ou effacez la recherche.',
      clear: 'Effacer',
      cta: 'Ouvrir la page du catalogue complet',
    },
  },
  footer: {
    note: 'Aucun compte nécessaire. Pas de cookies de suivi.',
    copy: '© 2026 AiBOX.im · données du catalogue issues de GitHub, pages générées en HTML statique.',
    independent:
      'AiBOX est un projet communautaire indépendant, sans lien avec les éditeurs officiels des applications présentées.',
    github: 'GitHub',
    linksTitle: 'Pages',
    builtAt: 'Compilé le',
    staleHint: 'Des données anciennes ? Actualisez',
  },
  labels: {
    viewGuide: 'Voir le guide',
    appFolder: 'le dossier propre à l’application',
    officialBrandMark: 'logo officiel de la marque',
    statsPaused: 'Statistiques en pause',
  },
  notice: {
    untranslated: (name: string) => `Cette page n’est pas encore traduite en ${name} — elle s’affiche en anglais pour le moment.`,
    englishVersion: 'English',
    downloadUpgrade:
      'Si vous utilisez AiBOX v0.1.20 ou une version antérieure, mettez-le à jour d’abord. D’ici là, suivez les instructions de désinstallation officielles d’OpenClaw, Cline, Continue, Pi ou Nanobot. Évitez de désinstaller ou de réinstaller ces applications depuis AiBOX.',
  },
  seo: {
    home: {
      title: 'AiBOX - Installé jusqu’à ce que ça marche | aibox.im',
      desc: 'AiBOX installe les outils d’IA de bureau à votre place : il analyse votre PC, installe dans l’ordre, renseigne votre clé API et prouve que tout fonctionne. Portable, sans droits administrateur.',
    },
    apps: {
      title: 'Catalogue d’applications - les outils d’IA qu’AiBOX installe pour vous | aibox.im',
      desc: 'Le catalogue d’AiBOX : difficulté, plateformes et état en un coup d’œil. Les données viennent du registry GitHub, vérifiées chaque jour.',
    },
    collections: {
      coding: {
        title: 'Quel outil de code IA choisir ? — installation avec AiBOX | aibox.im',
        desc: 'Sept outils de code IA comparés : celui qui vit dans VS Code, celui qui vit dans votre terminal, l’éditeur avec l’IA intégrée. Tous installables avec AiBOX.',
      },
      localModels: {
        title: 'Faire tourner des modèles d’IA sur son ordinateur — installation avec AiBOX | aibox.im',
        desc: 'Faites tourner des modèles d’IA ouverts sur votre ordinateur — sans clé API, sans facture, et vos données ne quittent pas la machine. Choisissez un moteur, puis un client pour lui parler.',
      },
      chatClients: {
        title: 'Discuter avec une IA — quel client choisir ? | aibox.im',
        desc: 'Six clients de chat IA comparés : fenêtres de discussion du quotidien, espaces de travail complets avec mémoire et outils MCP, et interfaces de roleplay. Tous installables avec AiBOX.',
      },
    },
    download: {
      title: 'Télécharger AiBOX - versions portables Windows et macOS avec sommes de contrôle | aibox.im',
      desc: 'Téléchargez la version portable d’AiBOX pour Windows ou macOS — sans programme d’installation, sans droits administrateur. Version, somme de contrôle SHA-256 et guides SmartScreen / Gatekeeper inclus.',
    },
    faq: {
      title: 'FAQ - installer des applications d’IA sans terminal | aibox.im',
      desc: 'Des réponses directes : faut-il un terminal, est-ce sûr, quels droits administrateur, comment désinstaller, où vit votre clé API, que faire en cas de problème réseau.',
    },
    about: {
      title: 'À propos d’AiBOX - un projet communautaire indépendant | aibox.im',
      desc: 'Ce qu’AiBOX est et n’est pas : un projet communautaire indépendant, portable, qui fait vraiment fonctionner les outils d’IA de bureau — avec les sommes de contrôle publiées pour chaque version.',
    },
    feedback: {
      title: 'Votre avis - e-mail et rapport dans l’app | aibox.im',
      desc: 'Un bug, ou une installation qui ne se termine pas ? Utilisez le rapport en un clic dans l’app ou écrivez à hi@aibox.im — des diagnostics expurgés aident beaucoup.',
    },
    giveaway: {
      title: "Distribution gratuite de codes d’activation | aibox.im",
      desc: "À chaque distribution, une série limitée de codes d’activation est libérée. Passez la vérification humaine, cliquez une fois : seul le gagnant voit son code. Premier arrivé, premier servi.",
    },
    privacy: {
      title: 'Confidentialité - sans cookies, sans compte, votre clé ne passe jamais par nous | aibox.im',
      desc: 'Confidentialité chez AiBOX : pas de cookies, pas de compte, votre clé API reste sur votre machine, les journaux restent en local — et rien ici ne permet de vous identifier.',
    },
    gatekeeper: {
      title: 'macOS bloque l’application - quatre étapes pour l’ouvrir | aibox.im',
      desc: '« macOS ne peut pas vérifier le développeur » en quatre étapes : clic droit → Ouvrir → autoriser dans Confidentialité et sécurité → terminé. Pourquoi cela arrive et comment vérifier la somme de contrôle.',
    },
    smartscreen: {
      title: 'Avertissement Windows SmartScreen - poursuivre l’installation en quatre étapes | aibox.im',
      desc: '« Windows a protégé votre PC » en quatre étapes : Informations complémentaires → Exécuter quand même → confirmer → ouvrir. Vérification SHA-256 incluse.',
    },
    netcheck: {
      title: 'Auto-diagnostic réseau - téléchargements lents et erreurs d’installation | aibox.im',
      desc: 'Téléchargement lent ou erreur réseau en pleine installation ? Cinq vérifications : accès à Internet, accès à GitHub, autre réseau, laisser AiBOX changer de miroir, exporter les diagnostics.',
    },
    openclaw: {
      title: 'Installer OpenClaw en 2026 - le configurer sans terminal | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `Guide d’installation d’OpenClaw : trois étapes pour l’installer, configuration de la clé API en ${pathCount} parcours (${pathNames}), prérequis système et FAQ.`,
    },
    landing: {
      title: (name: string) => `Installer et configurer ${name} | aibox.im`,
      desc: (name: string, tagline: string) =>
        `Guide d’installation de ${name} : trois étapes pour le configurer — ${tagline || 'prérequis système, configuration du modèle et FAQ sur une seule page.'}`,
      descShort: (raw: string) => `${raw} — prérequis système, versions et FAQ.`,
    },
  },
};

export default dictFr;
