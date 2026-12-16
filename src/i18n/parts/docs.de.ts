// 内容页片段：docs · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'So benutzen Sie AiBOX',
    description:
      'Einmal freischalten, eine App auswählen, AiBOX herunterladen und prüfen lassen, dann loslegen. Anleitungen zu jeder App finden Sie hier.',
    stepsTitle: 'Vier Schritte',
    step1: 'Öffnen Sie AiBOX und fügen Sie Ihren Aktivierungscode ein. Ein Code schaltet einen Rechner frei – anfordern können Sie ihn über die Feedback-Seite.',
    step2: 'Wählen Sie die gewünschte App aus dem Katalog.',
    step3: 'Klicken Sie auf Installation starten. AiBOX lädt die Datei herunter, prüft, ob sie genau die richtige ist, und installiert der Reihe nach, was fehlt.',
    step4: 'Öffnen Sie die installierte App und folgen Sie ihrer eigenen Einrichtungshilfe – der Schlüssel steht schon dort, wo er hingehört.',
    appsTitle: 'Anleitungen zu den Apps',
    appsDesc: 'Jede App hat eine eigene Seite mit einer Anleitung Schritt für Schritt.',
    guidesTitle: 'Häufige Fragen',
    guideGatekeeper: 'macOS sagt „kann nicht geöffnet werden“ — was tun',
    guideSmartscreen: 'Windows sagt „unbekannter Herausgeber“ — was tun',
    guideNetwork: 'Downloads sind langsam oder scheitern — prüfen Sie Ihre Verbindung',
    downloadCta: 'AiBOX herunterladen',
    catalogCta: 'Alle Apps ansehen',
    feedbackCta: 'Problem melden',
  },
};

export default part;
