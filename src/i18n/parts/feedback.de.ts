// 内容页片段：feedback · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Feedback',
    lede:
      'Ein Fehler gefunden oder etwas lässt sich nicht installieren? Nehmen Sie den schnellsten Weg unten.',
    channels: [
      {
        h: 'Probleme mit dem Installer',
        p:
          'Abstürze, unverständliche Fehlermeldungen, eine App, die sich partout nicht installieren lässt: Öffnen Sie ein Issue im Repository aibox-app. Schreiben Sie dazu, was Sie getan haben und was Sie gesehen haben – der genaue Wortlaut einer Fehlermeldung hilft sehr.',
        cta: 'Issues von aibox-app öffnen',
        href: 'https://github.com/imAiBOX/aibox-app/issues',
      },
      {
        h: 'Diese Website',
        p: 'Kaputte Links, falsche Anleitungen, Tippfehler: dafür ist das Repository aibox-site zuständig.',
        cta: 'Issues von aibox-site öffnen',
        href: 'https://github.com/imAiBOX/aibox-site/issues',
      },
      {
        h: 'E-Mail',
        p:
          'Alles, was nicht in ein Issue passt – Fragen, Partnerschaften, Presse – geht an unser Postfach, und ein Mensch liest es.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Tipp: Lassen Sie AiBOX den Bericht senden',
    diag:
      'Wenn AiBOX einen Fehler anzeigt, hat dieser Bildschirm jetzt eine Schaltfläche „Bericht senden“: Sie sehen den genauen Text, bevor irgendetwas Ihren Rechner verlässt, Geheimnisse sind bereits daraus entfernt, und von allein wird nie etwas gesendet. Die Diagnosedatei exportieren und von Hand anhängen geht weiterhin.',
  },
};
export default part;
