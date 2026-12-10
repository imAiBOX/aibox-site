// 内容页片段：privacy · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Confidentialité',
    lede: 'En bref : des compteurs anonymes de vues, de téléchargements et d’installations, plus un relevé d’usage anonyme que vous pouvez désactiver. Pas de cookies, pas d’identifiant personnel, et nous ne touchons jamais à vos fichiers.',
    blocks: [
      {
        h: 'Ce site',
        p: 'Les pages sont servies par Cloudflare. Nous ne posons pas de cookies de suivi ni d’identifiant de visiteur durable. Les compteurs de vues et de clics sur le bouton de téléchargement sont anonymes (voir plus bas). Les boutons de téléchargement ouvrent GitHub, qui sert ces fichiers selon sa propre politique de confidentialité ; la copie facultative « hébergée ici » de la page de téléchargement est servie par Cloudflare Pages directement depuis aibox.im, donc aucun des deux chemins ne passe par une redirection qui pourrait vous enregistrer. Cloudflare peut traiter des journaux de requêtes standards pour son exploitation et sa sécurité.',
      },
      {
        h: 'Compteurs anonymes (vues, téléchargements, installations)',
        p: 'Les pages d’app affichent des compteurs de vues et de téléchargements, et l’app AiBOX pour ordinateur signale une installation après une installation réussie. Le comptage est anonyme : chaque événement ne garde que l’identifiant de l’app et le type d’événement (« vue », « téléchargement » ou « installation ») — pas d’adresse IP, pas de navigateur, pas de cookies, pas d’horodatage, pas d’identifiant d’appareil ou de personne. Les événements sont regroupés en totaux entiers par app, en mémoire, puis enregistrés au plus une fois tous les 100 événements ou toutes les 5 minutes (avec un plafond d’écriture quotidien) ; nous ne gardons que les totaux, jamais les événements isolés, et seulement tant que les compteurs sont affichés. Les annonces et publicités de l’écran d’accueil suivent le même comptage : nous ne gardons que le nombre d’affichages et de clics par contenu — jamais qui l’a vu.',
      },
      {
        h: 'Relevé d’usage anonyme',
        p: 'L’app AiBOX pour ordinateur envoie un court relevé d’usage anonyme. Ce que nous recevons : la version de l’app, le système et sa version, le type de processeur, le modèle de l’appareil, le nom du processeur et de la carte graphique, la version du pilote graphique, le nombre de cœurs, la taille de la mémoire et du disque, l’espace disque libre, la résolution de l’écran, la langue de l’interface, la liste des apps installées par AiBOX, le type d’événement (installation, démarrage, signal quotidien, désinstallation) et un identifiant d’installation aléatoire créé sur votre machine. Ce que nous ne recevons jamais : numéros de série, nom de l’ordinateur ou de l’hôte, nom d’utilisateur ou de compte, noms ou contenu de fichiers, captures d’écran, frappes au clavier, empreintes de navigateur, adresses IP — une adresse IP n’est jamais enregistrée. Une seule indication de région est conservée : le pays où se trouve votre appareil, c’est-à-dire le code pays à deux lettres que Cloudflare nous transmet au moment de la requête — ce code et un comptage, rien de plus, sans adresse IP ni localisation à l’échelle d’une ville ou d’une rue. Les relevés sont rattachés uniquement à cet identifiant aléatoire, que vous pouvez réinitialiser dans les réglages ; le réinitialiser coupe aussitôt le lien avec tout ce qui a été envoyé avant.',
      },
      {
        h: 'Désactiver le relevé',
        p: 'Réglages → Confidentialité → Statistiques d’usage anonymes. Le désactiver arrête immédiatement tout envoi : l’app continue de fonctionner exactement pareil et rien n’est mis en attente pour plus tard. Les totaux déjà reçus sont de simples compteurs, impossibles à relier à une personne, et restent donc dans l’ensemble.',
      },
      {
        h: 'Votre clé API',
        a: '',
        p: 'Votre clé est écrite uniquement dans le fichier de configuration de l’app visée, sur votre ordinateur. Elle ne nous parvient jamais : nous n’avons aucun service qui pourrait la recevoir, et nous n’en voulons pas.',
      },
      {
        h: 'La page de téléchargement',
        p: 'La version et la somme de contrôle affichées sur la page de téléchargement sont récupérées anonymement depuis l’API publique de GitHub, avec un cache local de 5 minutes. GitHub voit une requête d’API publique ordinaire ; nous ne voyons rien.',
      },
      {
        h: 'Journaux et diagnostics',
        p: 'Les journaux de l’app restent sur votre machine. Quand vous exportez un diagnostic, c’est vous qui décidez d’envoyer ce fichier ; les secrets sont retirés avant son écriture.',
      },
      {
        h: 'Des limites honnêtes',
        p: 'Cloudflare conserve des journaux serveur standards (adresse IP, page demandée) pour son exploitation et sa sécurité. Nous ne les utilisons pas pour dresser des profils et ne les partageons pas avec des annonceurs. Si cela change un jour, cette page le dira avant.',
      },
    ],
    contactH: 'Questions sur cette page',
    contact: 'Écrivez à hi@aibox.im — nous répondons en mots simples.',
  },
};

export default part;
