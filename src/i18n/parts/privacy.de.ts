// 内容页片段：privacy · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Datenschutz',
    lede: 'Kurz gesagt: anonyme Zähler für Aufrufe, Downloads und Installationen plus eine abschaltbare anonyme Nutzungsmeldung — keine Cookies, keine personenbezogenen Kennungen, und wir fassen Ihre Dateien nie an.',
    blocks: [
      {
        h: 'Diese Website',
        p: 'Die Seiten liefert Cloudflare aus. Wir setzen keine Tracking-Cookies und keine dauerhaften Besucherkennungen. Die Zähler für Aufrufe und Klicks auf den Download-Button sind anonym (siehe unten). Die Download-Buttons öffnen GitHub, das diese Dateien nach seiner eigenen Datenschutzerklärung ausliefert; die optionale Kopie „hier gehostet“ auf der Download-Seite liefert Cloudflare Pages direkt von aibox.im aus — keiner der beiden Wege führt über eine Weiterleitung, die Sie protokollieren könnte. Cloudflare kann für Betrieb und Sicherheit übliche Anfrage-Logs verarbeiten.',
      },
      {
        h: 'Anonyme Zähler (Aufrufe, Downloads, Installationen)',
        p: 'App-Seiten zeigen Zähler für Aufrufe und Downloads, und die AiBOX-Desktop-App meldet nach einer erfolgreichen Installation ein Installationsereignis. Gezählt wird anonym: Jedes Ereignis speichert nur die App-Kennung und die Art des Ereignisses („Aufruf“, „Download“ oder „Installation“) — keine IP-Adresse, keinen Browser, keine Cookies, keine Zeitstempel, keine Geräte- oder Personenkennungen. Die Ereignisse werden im Arbeitsspeicher zu ganzzahligen Summen je App zusammengefasst und höchstens alle 100 Ereignisse oder alle 5 Minuten gespeichert (mit einem Tageslimit für Schreibvorgänge); wir behalten nur die Summen, nie einzelne Ereignisse, und nur solange die Zähler angezeigt werden. Für Ankündigungen und Anzeigen auf dem Startbildschirm gilt dieselbe Zählweise: Wir speichern nur, wie oft ein Inhalt angezeigt und angeklickt wurde — nie, wer ihn gesehen hat.',
      },
      {
        h: 'Anonyme Nutzungsmeldung',
        p: 'Die AiBOX-Desktop-App sendet eine kurze anonyme Nutzungsmeldung. Das erfassen wir: App-Version, Betriebssystem und Systemversion, Prozessortyp, Gerätemodell, Name von Prozessor und Grafikkarte, Treiberversion der Grafikkarte, Anzahl der Prozessorkerne, Größe von Arbeitsspeicher und Datenträger, freier Speicherplatz, Bildschirmauflösung, Sprache der Oberfläche, die von AiBOX installierten Apps, die Art des Ereignisses (Installation, Start, tägliches Lebenszeichen, Deinstallation) und eine zufällige Installationskennung, die auf Ihrem Rechner entsteht. Das erfassen wir nie: Seriennummern, Computer- oder Hostnamen, Benutzer- oder Kontonamen, Dateinamen oder Dateiinhalte, Bildschirmfotos, Tastatureingaben, Browser-Fingerabdrücke und IP-Adressen — eine IP-Adresse wird nie gespeichert. Eine Regionsangabe behalten wir: das Land, in dem Ihr Gerät steht, also den zweistelligen Ländercode, den Cloudflare uns beim Abruf mitgibt — nur diesen Code plus eine Zählung, ohne IP-Adresse und ohne Angabe auf Stadt- oder Straßenebene. Meldungen hängen allein an dieser zufälligen Kennung, die Sie in den Einstellungen zurücksetzen können; nach dem Zurücksetzen ist die Verbindung zu allem früher Gemeldeten sofort gekappt.',
      },
      {
        h: 'Nutzungsmeldung abschalten',
        p: 'Einstellungen → Datenschutz → Anonyme Nutzungsstatistik. Ausgeschaltet stoppt jede Meldung sofort — die App läuft unverändert weiter, und nichts wird für später aufgespart. Summen, die schon angekommen sind, sind reine Zähler, lassen sich keiner Person zuordnen und bleiben deshalb in der Gesamtsumme.',
      },
      {
        h: 'Ihr API-Schlüssel',
        a: '',
        p: 'Ihr Schlüssel wird nur in die Konfigurationsdatei der Ziel-App auf Ihrem Rechner geschrieben. Er erreicht uns nie — wir betreiben keinen Dienst, der ihn empfangen könnte, und wir wollen ihn auch nicht.',
      },
      {
        h: 'Die Download-Seite',
        p: 'Version und Prüfsumme auf der Download-Seite werden anonym über die öffentliche API von GitHub geholt und 5 Minuten lokal zwischengespeichert. GitHub sieht eine gewöhnliche öffentliche API-Anfrage; wir sehen nichts.',
      },
      {
        h: 'Protokolle und Diagnose',
        p: 'Anwendungsprotokolle bleiben auf Ihrem Rechner. Wenn Sie eine Diagnose exportieren, entscheiden Sie, ob Sie diese Datei senden — Geheimnisse werden vorher daraus entfernt.',
      },
      {
        h: 'Ehrliche Grenzen',
        p: 'Cloudflare führt übliche Server-Logs (IP-Adresse, aufgerufene Seite) für eigenen Betrieb und eigene Sicherheit. Wir nutzen sie nicht, um Profile zu bilden, und geben sie nicht an Werbetreibende weiter. Sollte sich das ändern, steht es zuerst auf dieser Seite.',
      },
    ],
    contactH: 'Fragen zu dieser Seite',
    contact: 'Schreiben Sie an hi@aibox.im — wir antworten in klaren Worten.',
  },
};

export default part;
