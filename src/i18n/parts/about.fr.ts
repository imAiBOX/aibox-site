// 内容页片段：about · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'À propos d’AiBOX',
    lede: 'AiBOX (boîte intelligente) installe des outils d’IA de bureau pour celles et ceux qui veulent simplement que ça marche.',
    blocks: [
      {
        h: 'Ce que c’est',
        p: 'Un petit programme portable pour Windows et macOS. Vous choisissez une app dans le catalogue, AiBOX vérifie votre machine, installe dans l’ordre ce qui manque, renseigne votre clé API, puis vérifie que l’app répond vraiment. Si quelque chose bloque, il l’écarte — en mots simples, une étape à la fois.',
      },
      {
        h: 'Ce qu’il fait aujourd’hui',
        p: 'Il installe plus de 40 applications d’IA de bureau depuis un catalogue dont les fichiers et les sommes de contrôle sont vérifiés à chaque version. Un code d’activation par machine — pas de compte, pas d’abonnement, rien à renouveler. Un centre de messages pour les annonces et les notes d’assistance. Le transfert de fichiers du téléphone vers le PC sur votre propre Wi-Fi. Le signalement d’un problème en un clic. Et son propre canal de mises à jour, pour ne jamais rester bloqué sur une ancienne version parce qu’une source de téléchargement est lente.',
      },
      {
        h: 'Ce que ce n’est pas',
        p: 'AiBOX n’est ni une boutique, ni un service en ligne, ni une application de discussion. C’est une boîte à outils : il installe vos outils et les fait fonctionner, puis il s’efface.',
      },
      {
        h: 'Un projet indépendant',
        p: 'AiBOX est un projet communautaire indépendant, sans lien avec les apps officielles du catalogue. Leurs noms et marques appartiennent à leurs propriétaires. Nous ne faisons que les installer.',
      },
      {
        h: 'Code source et vérification',
        p: 'Le code source de l’installateur AiBOX n’est plus public. Restent publics ce qu’il vous faut pour vérifier : les données du catalogue et le code source du site (aibox-registry, aibox-site), ainsi que la somme SHA-256 de chaque version — visible sur la page de téléchargement et contrôlée automatiquement par le client avant toute installation.',
      },
    ],
    contactH: 'Contact',
    contact: 'Questions, partenariats ou presse : hi@aibox.im. Pour un bug, le plus rapide est le rapport en un clic dans l’application ; un e-mail arrive dans la même boîte.',
    github: 'Organisation GitHub',
  },
};

export default part;
