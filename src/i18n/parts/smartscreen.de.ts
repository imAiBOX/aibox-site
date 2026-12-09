// 内容页片段：smartscreen · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Windows-SmartScreen-Warnung – was zu tun ist',
    lede:
      'Beim ersten Start einer heruntergeladenen Datei erscheint sie immer. Sie ist keine Virenwarnung zu AiBOX. Vier Klicks, dann sind Sie drin.',
    intro: 'Wann erscheint sie?',
    introBody:
      'Nur beim ersten Start einer Datei, die Sie aus dem Internet geladen haben. Windows kennt diese Datei noch nicht und bittet Sie deshalb, noch einmal nachzusehen.',
    stepsH: 'Vier Schritte',
    steps: [
      {
        t: 'Auf „Weitere Informationen“ klicken',
        d:
          'Der blaue Bildschirm „Windows hat Ihren PC geschützt“ verdeckt die Schaltflächen. „Weitere Informationen“ zeigt sie.',
      },
      {
        t: 'Auf „Trotzdem ausführen“ klicken',
        d: 'Die Schaltfläche steht unten im Dialog, neben „Nicht ausführen“. Wir wollen „Trotzdem ausführen“.',
      },
      {
        t: 'Bestätigen, wenn gefragt wird',
        d: 'Es kann ein Fenster der Benutzerkontensteuerung erscheinen. Wählen Sie „Ja“.',
      },
      { t: 'Fertig', d: 'AiBOX öffnet sich. Für diese Datei erscheint der Dialog nicht wieder.' },
    ],
    shaH: 'So prüfen Sie, ob die Datei echt ist',
    shaBody:
      'Jede veröffentlichte Datei hat eine SHA-256-Prüfsumme, die auf der Download-Seite und auf der GitHub-Releases-Seite steht. Vergleichen Sie sie mit Ihrer heruntergeladenen Datei – weicht sie ab, starten Sie die Datei nicht. AiBOX prüft außerdem jeden Download vor der Installation automatisch.',
    shaCta: 'Download-Seite öffnen',
    noteH: 'Warum erscheint das überhaupt?',
    noteBody:
      'AiBOX ist derzeit eine portable App ohne Signatur – Code-Signing-Zertifikate kosten Geld, das wir lieber in das Werkzeug selbst stecken. Wenn genug Menschen es nutzen, kaufen wir ein Zertifikat, und dieser Dialog verschwindet. Bis dahin ist die Prüfsumme oben Ihr Beleg.',
    safetyH: 'Eine Regel, immer',
    safetyBody:
      'Geben Sie Ihren API-Schlüssel niemals an andere weiter. AiBOX fragt nur danach, um ihn in die Konfigurationsdatei der App auf Ihrem eigenen Computer zu schreiben.',
    back: 'Zur Startseite',
  },
};
export default part;
