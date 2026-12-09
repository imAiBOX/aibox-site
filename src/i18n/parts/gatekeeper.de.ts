// 内容页片段：gatekeeper · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS meldet, dass die App nicht überprüft werden kann',
    lede:
      'Beim ersten Öffnen von AiBOX auf einem Mac hält macOS die App an. Das ist keine Virenwarnung. Vier Schritte, dann sind Sie drin.',
    intro: 'Wann erscheint das?',
    introBody:
      'Nur beim ersten Öffnen der heruntergeladenen App. macOS kennt diesen Entwickler noch nicht und bittet Sie deshalb, noch einmal nachzusehen.',
    stepsH: 'Vier Schritte',
    steps: [
      {
        t: 'Die App in „Programme“ rechtsklicken',
        d:
          'Finder → „Programme“ öffnen, AiBOX suchen, dann mit gedrückter Control-Taste klicken (oder mit zwei Fingern klicken) und „Öffnen“ wählen. Ein normaler Doppelklick startet nichts.',
      },
      {
        t: 'Im Dialog „Öffnen“ klicken',
        d:
          'Der Hinweis sagt, dass macOS den Entwickler nicht überprüfen kann. Die Schaltfläche „Öffnen“ ist da – sie erscheint nur beim Rechtsklick.',
      },
      {
        t: 'Immer noch blockiert? Einmal erlauben',
        d:
          'Systemeinstellungen → „Datenschutz & Sicherheit“ → ganz nach unten scrollen → „Trotzdem öffnen“, dann denselben Dialog noch einmal bestätigen.',
      },
      { t: 'Fertig', d: 'AiBOX öffnet sich. macOS fragt für diese App nicht noch einmal.' },
    ],
    shaH: 'So prüfen Sie, ob die Datei echt ist',
    shaBody:
      'Jede veröffentlichte Datei hat eine SHA-256-Prüfsumme, die auf der Download-Seite und auf der GitHub-Releases-Seite steht. Vergleichen Sie sie mit Ihrer Datei – weicht sie ab, starten Sie sie nicht.',
    shaCta: 'Download-Seite öffnen',
    noteH: 'Warum passiert das?',
    noteBody:
      'Der macOS-Build ist ad-hoc signiert – genug zum Laufen, aber nicht mit einer Apple Developer ID. Die Notarisierung bei Apple kostet 99 $ pro Jahr, und die haben wir (noch) nicht bezahlt. Deshalb kann macOS nicht prüfen, wer die App gebaut hat. Vielleicht notarisieren wir später, dann verschwindet dieser Dialog ganz. Bis dahin ist die Prüfsumme oben Ihr Beleg.',
    safetyH: 'Eine Regel, immer',
    safetyBody:
      'Geben Sie Ihren API-Schlüssel niemals an andere weiter. AiBOX fragt nur danach, um ihn in die Konfigurationsdatei der App auf Ihrem eigenen Computer zu schreiben.',
    back: 'Zur Startseite',
  },
};
export default part;
