// 内容页片段：about · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'À propos d’AiBOX',
    lede: 'AiBOX (nom chinois : 智能盒子) installe des outils d’IA de bureau pour celles et ceux qui veulent simplement que ça marche.',
    blocks: [
      {
        h: 'Ce que c’est',
        p: 'Un petit programme portable pour Windows et macOS. Vous choisissez une app dans le catalogue, AiBOX vérifie votre machine, installe dans l’ordre ce qui manque, renseigne votre clé API, puis vérifie que l’app répond vraiment. Si quelque chose bloque, il l’écarte — en mots simples, une étape à la fois.',
      },
      {
        h: 'Ce que ce n’est pas',
        p: 'AiBOX n’est ni une boutique, ni un service en ligne, ni un assistant avec qui discuter. C’est une boîte à outils : il installe vos outils et les fait fonctionner, puis il s’efface.',
      },
      {
        h: 'Un projet indépendant',
        p: 'AiBOX est un projet communautaire indépendant, sans lien avec les apps officielles du catalogue. Leurs noms et marques appartiennent à leurs propriétaires. Nous ne faisons que les installer.',
      },
      {
        h: 'Open source',
        p: 'Le programme d’installation, ce site et les données du catalogue sont dans des dépôts GitHub publics de l’organisation imAiBOX. Lisez le code, vérifiez les sommes de contrôle, proposez une pull request.',
      },
    ],
    contactH: 'Contact',
    contact: 'Questions, partenariats ou presse : hi@aibox.im. Pour un bug, le plus rapide reste les Issues GitHub.',
    github: 'Organisation GitHub',
  },
};

export default part;
