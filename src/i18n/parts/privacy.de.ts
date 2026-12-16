// 内容页片段：privacy · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Datenschutz',
    lede: 'Kein Konto, keine Tracking-Cookies, kein Profil von Ihnen — und Ihre API-Schlüssel verlassen Ihren Rechner nie.',
    blocks: [
      {
        h: 'Diese Website',
        p: 'Die Seiten liefert Cloudflare aus. Wir setzen keine Tracking-Cookies und keine dauerhaften Besucherkennungen. Die Download-Buttons führen direkt zu Dateien, die Cloudflare Pages von aibox.im ausliefert — keine Weiterleitung über einen Dritten, die Sie protokollieren könnte. Cloudflare kann für Betrieb und Sicherheit übliche Anfrage-Logs verarbeiten.',
      },
      {
        h: 'Ihr API-Schlüssel',
        a: '',
        p: 'Ihr Schlüssel wird nur in die Konfigurationsdatei der Ziel-App auf Ihrem eigenen Rechner geschrieben. Er erreicht uns nie — wir betreiben keinen Dienst, der ihn empfangen könnte, und wir wollen ihn auch nicht.',
      },
      {
        h: 'Die Download-Seite',
        p: 'Version und Prüfsumme auf der Download-Seite stammen aus einem beim Build eingefrorenen Stand der Veröffentlichung, der von unserer CI vor jedem Deployment erneut überprüft wird — Ihr Browser stellt dafür keine Anfrage an GitHub. App-Seiten können über einen kleinen Zwischendienst von uns die neueste Version aus dem öffentlichen aibox-registry erneut prüfen; er hält die Antwort einige Minuten im Cache und notiert nicht, wer danach gefragt hat.',
      },
      {
        h: 'Protokolle und Diagnose',
        p: 'Anwendungsprotokolle bleiben auf Ihrem Rechner. Wenn AiBOX einen Fehler anzeigt, sendet die Schaltfläche „Bericht senden“ einen Bericht, den Sie selbst senden wollten; eine Diagnose exportieren funktioniert genauso – Geheimnisse werden entfernt, bevor etwas geschrieben oder gesendet wird. Von allein verlässt nichts Ihren Rechner.',
      },
      {
        h: 'Ehrliche Grenzen',
        p: 'Cloudflare behält übliche Server-Logs (IP-Adresse, aufgerufene Seite) für eigenen Betrieb und eigene Sicherheit. Wir nutzen sie nicht, um Profile zu bilden, und geben sie nicht an Werbetreibende weiter. Sollte sich das ändern, steht es zuerst auf dieser Seite.',
      },
    ],
    contactH: 'Fragen zu dieser Seite',
    contact: 'Schreiben Sie an hi@aibox.im — wir antworten in klaren Worten.',
  },
};

export default part;
