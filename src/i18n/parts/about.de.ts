// 内容页片段：about · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'Über AiBOX',
    lede: 'AiBOX (chinesischer Name: 智能盒子) installiert KI-Werkzeuge für den Schreibtisch für Menschen, die einfach wollen, dass es läuft.',
    blocks: [
      {
        h: 'Was es ist',
        p: 'Ein kleines portables Programm für Windows und macOS. Sie wählen im App-Katalog eine App aus, AiBOX prüft Ihren Rechner, installiert der Reihe nach, was fehlt, trägt Ihren API-Schlüssel ein und prüft dann, ob die App wirklich antwortet. Steht etwas im Weg, räumt es das aus — in klaren Worten, Schritt für Schritt.',
      },
      {
        h: 'Was es heute kann',
        p: 'Es installiert über 40 KI-Apps für den Schreibtisch aus einem Katalog, dessen Downloads und Prüfsummen bei jeder Version geprüft werden. Ein Aktivierungscode pro Rechner – kein Konto, kein Abo, nichts zu verlängern. Ein Nachrichtenzentrum für Ankündigungen und Hinweise zum Support. Dateien vom Handy auf den PC übertragen, über Ihr eigenes WLAN. Probleme mit einem Klick melden. Und ein eigener Update-Kanal, damit Sie nie auf einem alten Build hängen bleiben, nur weil eine Download-Quelle langsam ist.',
      },
      {
        h: 'Was es nicht ist',
        p: 'AiBOX ist kein Shop, kein Cloud-Dienst und keine Chat-App. Es ist ein Werkzeugkasten: Es bringt Ihre Werkzeuge zum Laufen und tritt dann zur Seite.',
      },
      {
        h: 'Unabhängig',
        p: 'AiBOX ist ein unabhängiges Gemeinschaftsprojekt und steht in keiner Verbindung zu den offiziellen Apps im Katalog. Deren Namen und Marken gehören ihren jeweiligen Inhabern. Wir installieren sie nur.',
      },
      {
        h: 'Quellcode und Überprüfung',
        p: 'Der Quellcode des AiBOX-Installationsprogramms ist nicht mehr öffentlich. Öffentlich bleibt, was Sie zum Überprüfen brauchen: die Katalogdaten und der Quellcode der Website (aibox-registry, aibox-site) sowie die SHA-256-Prüfsumme jeder Version – auf der Download-Seite einsehbar und vom Client vor jeder Installation automatisch kontrolliert.',
      },
    ],
    contactH: 'Kontakt',
    contact: 'Fragen, Partnerschaften oder Presse: hi@aibox.im. Fehler melden Sie am schnellsten mit dem Ein-Klick-Bericht in der App; eine E-Mail erreicht dasselbe Postfach.',
    github: 'GitHub-Organisation',
  },
};

export default part;
