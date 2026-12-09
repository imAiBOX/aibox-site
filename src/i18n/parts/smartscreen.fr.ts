// 内容页片段：smartscreen · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Avertissement SmartScreen de Windows : que faire',
    lede:
      'Il apparaît au premier lancement de tout fichier téléchargé. Ce n’est pas un avertissement de virus sur AiBOX. Quatre clics et c’est bon.',
    intro: 'Quand apparaît-il ?',
    introBody:
      'Uniquement la première fois que vous lancez un fichier téléchargé sur internet. Windows ne connaît pas encore ce fichier et vous demande donc de vérifier une fois de plus.',
    stepsH: 'Quatre étapes',
    steps: [
      {
        t: 'Cliquez sur « Informations complémentaires »',
        d:
          'L’écran bleu « Windows a protégé votre PC » cache les boutons. « Informations complémentaires » les fait apparaître.',
      },
      {
        t: 'Cliquez sur « Exécuter quand même »',
        d:
          'Il se trouve en bas de la fenêtre, à côté de « Ne pas exécuter ». C’est « Exécuter quand même » qu’il faut choisir.',
      },
      {
        t: 'Confirmez si on vous le demande',
        d: 'Une fenêtre de contrôle de compte d’utilisateur peut s’afficher. Choisissez « Oui ».',
      },
      { t: 'C’est parti', d: 'AiBOX s’ouvre. Cette fenêtre ne reviendra plus pour ce fichier.' },
    ],
    shaH: 'Comment vérifier que le fichier est authentique',
    shaBody:
      'Chaque fichier publié a une somme de contrôle SHA-256, indiquée sur la page de téléchargement et sur la page GitHub Releases. Comparez-la avec votre fichier téléchargé : si elles diffèrent, ne lancez pas le fichier. AiBOX vérifie aussi automatiquement chaque téléchargement avant l’installation.',
    shaCta: 'Ouvrir la page de téléchargement',
    noteH: 'Pourquoi cela arrive-t-il ?',
    noteBody:
      'AiBOX est pour l’instant une app portable non signée : un certificat de signature de code coûte de l’argent, et nous préférons le mettre dans l’outil lui-même. Quand assez de personnes l’utiliseront, nous achèterons un certificat et cette fenêtre disparaîtra. D’ici là, la somme de contrôle ci-dessus est votre preuve.',
    safetyH: 'Une règle, toujours',
    safetyBody:
      'N’envoyez jamais votre clé API à qui que ce soit. AiBOX ne la demande que pour l’écrire dans le fichier de configuration de l’app, sur votre propre ordinateur.',
    back: 'Retour à l’accueil',
  },
};
export default part;
