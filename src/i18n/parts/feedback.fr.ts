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
          'Plantage, message d\'erreur incompréhensible, application qui refuse de s\'installer : sur l\'écran d\'erreur, utilisez le rapport en un clic (vous voyez exactement ce qui sera envoyé, les secrets sont déjà effacés), ou écrivez à hi@aibox.im en disant ce que vous faisiez et ce que vous avez vu.',
        cta: 'Écrire à hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Ce site',
        p: 'Liens cassés, consignes fausses, fautes de frappe : écrivez à hi@aibox.im en précisant la page.',
        cta: 'Écrire à hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'E-mail',
        p:
          'Tout le reste — questions, partenariats, presse — arrive dans notre boîte, et un humain la lit.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Astuce : laisser AiBOX envoyer le rapport',
    diag:
      'Quand AiBOX affiche une erreur, cet écran a maintenant un bouton « Envoyer le rapport » : vous voyez le texte exact avant que quoi que ce soit ne quitte votre machine, les secrets sont déjà effacés, et rien ne part jamais tout seul. Exporter le fichier de diagnostic et le joindre à la main marche toujours aussi.',
  },
};
export default part;
