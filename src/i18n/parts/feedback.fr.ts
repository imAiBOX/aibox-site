// 内容页片段：feedback · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Vos retours',
    lede: 'Un bug, ou une installation qui ne passe pas ? Choisissez le canal le plus rapide ci-dessous.',
    channels: [
      {
        h: 'Problèmes d\'installation',
        p:
          'Plantage, message d\'erreur incompréhensible, application qui refuse de s\'installer : ouvrez un ticket dans le dépôt aibox-app. Dites ce que vous faisiez et ce que vous avez vu — le texte exact du message d\'erreur aide beaucoup.',
        cta: 'Ouvrir les tickets aibox-app',
        href: 'https://github.com/imAiBOX/aibox-app/issues',
      },
      {
        h: 'Ce site',
        p: 'Liens cassés, consignes fausses, fautes de frappe : c\'est le dépôt aibox-site qui s\'en occupe.',
        cta: 'Ouvrir les tickets aibox-site',
        href: 'https://github.com/imAiBOX/aibox-site/issues',
      },
      {
        h: 'E-mail',
        p:
          'Tout ce qui ne rentre pas dans un ticket — questions, partenariats, presse — arrive dans notre boîte, et un humain la lit.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Astuce : joindre un diagnostic',
    diag:
      'Si AiBOX propose d\'exporter un diagnostic, faites-le : le fichier est nettoyé des secrets et nous montre ce que votre machine a vu. Joignez-le à votre ticket.',
  },
};
export default part;
