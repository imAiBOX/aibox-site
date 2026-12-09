// 内容页片段：docs · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'Comment utiliser AiBOX',
    description:
      'Choisissez une app, laissez AiBOX la télécharger et la vérifier, puis servez-vous-en. Les guides de chaque app sont ici.',
    stepsTitle: 'Trois étapes',
    step1: 'Ouvrez AiBOX et choisissez l’app voulue dans la liste.',
    step2: 'Cliquez sur Lancer l’installation. AiBOX télécharge le fichier et vérifie que c’est bien celui attendu.',
    step3: 'Ouvrez l’app installée et suivez son propre guide de configuration.',
    appsTitle: 'Guides des apps',
    appsDesc: 'Chaque app a sa page, avec un tutoriel pas à pas.',
    guidesTitle: 'Questions fréquentes',
    guideGatekeeper: 'macOS dit « impossible d’ouvrir » — que faire',
    guideSmartscreen: 'Windows dit « éditeur inconnu » — que faire',
    guideNetwork: 'Téléchargements lents ou en échec — vérifiez votre connexion',
    downloadCta: 'Télécharger AiBOX',
    catalogCta: 'Voir toutes les apps',
    feedbackCta: 'Signaler un problème',
  },
};

export default part;
