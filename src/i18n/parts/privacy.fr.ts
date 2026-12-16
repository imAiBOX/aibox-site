// 内容页片段：privacy · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Confidentialité',
    lede: 'Aucun compte, aucun cookie de suivi, aucun profil de vous — et vos clés API ne quittent jamais votre ordinateur.',
    blocks: [
      {
        h: 'Ce site',
        p: 'Les pages sont servies par Cloudflare. Nous ne posons pas de cookies de suivi ni d’identifiants de visiteur persistants. Les boutons de téléchargement mènent directement à GitHub, qui fournit ces fichiers selon sa propre politique de confidentialité ; la copie facultative « hébergée ici » de la page de téléchargement est servie par Cloudflare Pages directement depuis aibox.im — aucune des deux voies ne passe par une redirection qui pourrait vous enregistrer. Cloudflare peut traiter des journaux de requêtes standards pour son exploitation et sa sécurité.',
      },
      {
        h: 'Votre clé API',
        a: '',
        p: 'Votre clé n’est écrite que dans le fichier de configuration de l’application visée, sur votre propre ordinateur. Elle ne nous parvient jamais — nous n’exploitons aucun service qui pourrait la recevoir, et nous n’en voulons pas.',
      },
      {
        h: 'La page de téléchargement',
        p: 'La version et l’empreinte affichées sur la page de téléchargement sont récupérées auprès de l’API publique de GitHub par un petit relais maison, qui les garde quelques minutes en cache et ne note pas qui les a demandées. GitHub voit une requête publique ordinaire ; de notre côté, nous ne gardons aucun registre des visiteurs.',
      },
      {
        h: 'Journaux et diagnostics',
        p: 'Les journaux de l’application restent sur votre machine. Quand AiBOX affiche une erreur, le bouton « Envoyer le rapport » envoie un rapport que vous avez choisi d’envoyer vous-même ; exporter un diagnostic marche de la même façon — les données sensibles sont effacées avant toute écriture ou tout envoi. Rien ne part de lui-même.',
      },
      {
        h: 'Des limites honnêtes',
        p: 'Cloudflare conserve des journaux serveur standards (adresse IP, page demandée) pour sa propre exploitation et sa sécurité. Nous ne les utilisons pas pour dresser des profils et ne les transmettons pas à des annonceurs. Si cela change un jour, cette page le dira en premier.',
      },
    ],
    contactH: 'Des questions sur cette page',
    contact: 'Écrivez à hi@aibox.im — nous répondons en mots simples.',
  },
};

export default part;
