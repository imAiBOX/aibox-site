// 内容页片段：netcheck · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Netzwerk-Selbsttest',
    lede: 'Langsamer Download oder Abbruch mit Netzwerkfehler? Zwei Minuten Prüfen löst die meisten Fälle.',
    stepsH: 'Der Reihe nach',
    steps: [
      {
        t: 'Funktioniert das Internet überhaupt?',
        d:
          'Öffnen Sie irgendeine Website im Browser. Lädt nichts, beheben Sie das zuerst – diese Liste hilft bei einer toten Verbindung nicht.',
      },
      {
        t: 'Sind die Download-Adressen erreichbar?',
        d:
          'AiBOX selbst wird von aibox.im ausgeliefert; die App-Pakete kommen aus den im Katalog genannten Quellen, viele davon auf GitHub. Öffnen sich aibox.im oder github.com nicht, kommen Downloads nicht durch.',
      },
      {
        t: 'Anderes Netzwerk probieren',
        d:
          'Wechseln Sie eine Minute auf den Hotspot Ihres Handys. Klappt es dort, liegt es an Ihrem üblichen Netzwerk (oder dessen Proxy-/VPN-Einstellungen).',
      },
      {
        t: 'AiBOX die Quelle wechseln lassen',
        d:
          'AiBOX probiert mehrere Download-Spiegel der Reihe nach und sagt Ihnen, wenn es wechselt. Fällt eine Quelle aus, nimmt es von selbst die nächste – lassen Sie es einfach fertig laufen.',
      },
      {
        t: 'Hängt es noch? Diagnose exportieren',
        d:
          'AiBOX kann einen bereinigten Bericht schreiben, was Ihr Rechner erlebt hat. Senden Sie ihn mit dem Ein-Klick-Bericht der App oder per E-Mail an hi@aibox.im – dann sehen wir echte Zahlen statt zu raten.',
      },
    ],
    faqLinkH: 'Weitere Fragen',
    faqLink: 'Die FAQ behandelt Schlüssel, Deinstallieren und SmartScreen.',
    faqCta: 'FAQ öffnen',
    feedbackCta: 'Problem melden',
    back: 'Zur Startseite',
  },
};
export default part;
