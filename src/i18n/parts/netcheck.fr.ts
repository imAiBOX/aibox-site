// 内容页片段：netcheck · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Auto-diagnostic du réseau',
    lede:
      'Téléchargement lent, ou installation qui s’arrête sur une erreur réseau ? Deux minutes de vérification règlent la plupart des cas.',
    stepsH: 'Dans l’ordre',
    steps: [
      {
        t: 'Internet fonctionne-t-il ?',
        d:
          'Ouvrez n’importe quel site dans le navigateur. Si rien ne s’affiche, réglez ça d’abord : cette liste ne peut rien pour une connexion coupée.',
      },
      {
        t: 'Les adresses de téléchargement sont-elles accessibles ?',
        d:
          'AiBOX lui-même est servi depuis aibox.im ; les paquets des applications viennent des sources indiquées dans le catalogue, souvent sur GitHub. Si aibox.im ou github.com ne s’ouvre pas, les téléchargements ne passent pas.',
      },
      {
        t: 'Essayez un autre réseau',
        d:
          'Passez une minute sur le partage de connexion de votre téléphone. Si ça marche là, le problème vient de votre réseau habituel (ou de ses réglages proxy/VPN).',
      },
      {
        t: 'Laissez AiBOX changer de source',
        d:
          'AiBOX essaie plusieurs serveurs de téléchargement l’un après l’autre et vous prévient quand il change. Si une source échoue, il passe seul à la suivante : laissez-le finir.',
      },
      {
        t: 'Toujours bloqué ? Exportez un diagnostic',
        d:
          'AiBOX peut écrire un rapport nettoyé de ce que votre machine a vu. Envoyez-le avec le rapport en un clic de l’application ou par e-mail à hi@aibox.im : nous regarderons les chiffres réels au lieu de deviner.',
      },
    ],
    faqLinkH: 'D’autres questions',
    faqLink: 'La FAQ parle des clés, de la désinstallation et de SmartScreen.',
    faqCta: 'Ouvrir la FAQ',
    feedbackCta: 'Signaler un problème',
    back: 'Retour à l’accueil',
  },
};
export default part;
