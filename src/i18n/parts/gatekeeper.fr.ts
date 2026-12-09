// 内容页片段：gatekeeper · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS dit qu’il ne peut pas vérifier l’app',
    lede:
      'À la première ouverture d’AiBOX sur un Mac, macOS l’arrête. Ce n’est pas un avertissement de virus. Quatre étapes et c’est bon.',
    intro: 'Quand cela apparaît-il ?',
    introBody:
      'Seulement la première fois que vous ouvrez l’app téléchargée. macOS ne connaît pas encore ce développeur et vous demande donc de vérifier une fois de plus.',
    stepsH: 'Quatre étapes',
    steps: [
      {
        t: 'Faites un clic droit sur l’app dans Applications',
        d:
          'Ouvrez le Finder → Applications, trouvez AiBOX, puis cliquez en gardant Control enfoncé (ou cliquez à deux doigts) et choisissez « Ouvrir ». Un simple double-clic refuse de démarrer.',
      },
      {
        t: 'Cliquez sur « Ouvrir » dans la fenêtre',
        d:
          'Le message dit que macOS ne peut pas vérifier le développeur. Le bouton « Ouvrir » est là : il n’apparaît qu’après un clic droit.',
      },
      {
        t: 'Toujours bloqué ? Autorisez une fois',
        d:
          'Réglages Système → « Confidentialité et sécurité » → faites défiler tout en bas → « Ouvrir quand même », puis confirmez une dernière fois la même fenêtre.',
      },
      { t: 'C’est parti', d: 'AiBOX s’ouvre. macOS ne vous le demandera plus pour cette app.' },
    ],
    shaH: 'Comment vérifier que le fichier est authentique',
    shaBody:
      'Chaque fichier publié a une somme de contrôle SHA-256, indiquée sur la page de téléchargement et sur la page GitHub Releases. Comparez-la avec le fichier téléchargé : si elles diffèrent, ne le lancez pas.',
    shaCta: 'Ouvrir la page de téléchargement',
    noteH: 'Pourquoi cela arrive-t-il ?',
    noteBody:
      'La version macOS est signée ad-hoc : assez pour démarrer, mais pas avec un Apple Developer ID. La notarisation par Apple coûte 99 $ par an, et nous ne l’avons pas (encore) payée. macOS ne peut donc pas vérifier qui a fait l’app. Nous la notariserons peut-être plus tard, et cette fenêtre disparaîtra. D’ici là, la somme de contrôle ci-dessus est votre preuve.',
    safetyH: 'Une règle, toujours',
    safetyBody:
      'N’envoyez jamais votre clé API à qui que ce soit. AiBOX ne la demande que pour l’écrire dans le fichier de configuration de l’app, sur votre propre ordinateur.',
    back: 'Retour à l’accueil',
  },
};
export default part;
