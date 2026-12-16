// 内容页片段：openclaw · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'App-Anleitung',
      lede: 'OpenClaw verbindet große Modelle mit deinen Chats — Telegram, WhatsApp und mehr. AiBOX installiert es und trägt deinen Schlüssel ein.',
      cta: 'AiBOX herunterladen',
      jumpReq: 'Systemvoraussetzungen',
      jumpConfig: 'Schlüssel einrichten',
      back: 'Zurück zum App-Katalog',
      alt: 'OpenClaw-Logos mit Hummer',
    },
    requirements: {
      heading: 'Systemvoraussetzungen',
      nodeH: 'Node.js (darauf läuft OpenClaw)',
      rec: 'Empfohlen',
      ok: 'Unterstützt',
      bad: 'Von OpenClaw nicht unterstützt',
      nodeNote: 'Dein Node zu alt? AiBOX installiert eine passende aktuelle Version daneben und lässt dein vorhandenes Node unverändert.',
      osH: 'Systeme',
      placeholder: 'in Arbeit · App-Katalog nicht erreichbar',
    },
    install: {
      heading: 'In drei Schritten installieren',
      steps: [
        {
          t: 'AiBOX installieren',
          d: 'Eine portabel Datei für Windows und macOS. Doppelklick, und es läuft — ohne Installationsprogramm und ohne Administratorrechte.',
          cta: 'Zum Download',
        },
        { t: 'OpenClaw auswählen', d: 'AiBOX prüft, was dein Rechner schon hat, und installiert das Fehlende — der Reihe nach, automatisch.', cta: '' },
        { t: 'Dem Assistenten folgen', d: 'Er trägt deinen API-Schlüssel ein, schreibt die Konfigurationsdatei und schickt eine echte Testnachricht. Du klickst nur.', cta: '' },
      ],
      done: 'Installiert heißt: es läuft.',
    },
    config: {
      heading: 'API-Schlüssel einrichten — {count} Wege',
      lede: 'Ein API-Schlüssel (ein langes Passwort, das zeigt, dass die Anfrage wirklich von dir kommt) erlaubt OpenClaw, mit einem Modellanbieter zu sprechen. Nimm den Weg, der zu dir passt.',
      autoNote: 'Wenn du über AiBOX installierst, erledigt sich dieser Schritt von selbst. Diese Seite ist für alle, die es lieber von Hand machen.',
      safetyH: 'Drei Regeln für deinen Schlüssel',
      safety: [
        'Gib ihn niemandem — auch der Support braucht deinen Schlüssel nie.',
        'Verdecke ihn auf Screenshots und in Chats.',
        'Ist er durchgesickert, widerrufe ihn im Konto des Anbieters und erstelle einen neuen.',
      ],
      writeH: 'Wohin der Schlüssel geschrieben wird',
      writeNote: 'In die eigene Konfigurationsdatei von OpenClaw, in deinem Benutzerordner. AiBOX legt vorher eine Sicherung an und behält deine übrigen Einstellungen.',
      getKeyH: 'So bekommst du einen Schlüssel',
      sharedWith: 'Derselbe Schlüssel gilt auch für {count} weitere Apps hier.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Empfohlen',
          rebate: 'Hinweis zur Partnerschaft: Melde dich über unseren Link an, erhalten wir unter Umständen eine Provision — am Preis für dich ändert das nichts.',
          why: 'Ein Schlüssel für alle Modelle, und Karten in Renminbi werden akzeptiert. Die Standardwahl für Einsteiger.',
          steps: ['openrouter.ai/keys öffnen und anmelden.', 'Einen kleinen Betrag aufladen — Karten in Renminbi werden akzeptiert.', 'Auf „Create Key“ klicken und die angezeigte Zeichenkette kopieren.'],
          keyHint: 'Beginnt mit sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'Die offizielle Claude-API — der direkte Weg beim Hersteller.',
          steps: ['console.anthropic.com öffnen und registrieren oder anmelden.', 'Unter Einstellungen → Billing Guthaben hinzufügen.', 'Einstellungen → Keys öffnen und auf „Create Key“ klicken.'],
          keyHint: 'Beginnt mit sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'Die offizielle OpenAI-API für GPT-Modelle.',
          steps: ['platform.openai.com öffnen und registrieren oder anmelden.', 'Guthaben hinzufügen — eine Zahlungskarte ist nötig.', 'API keys öffnen und auf „Create new secret key“ klicken.'],
          keyHint: 'Beginnt mit sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Ein Google-Konto genügt, und zum Ausprobieren gibt es ein kostenloses Kontingent.',
          steps: ['aistudio.google.com öffnen und mit dem Google-Konto anmelden.', 'Auf „Create API key“ klicken.', 'Die angezeigte Zeichenkette kopieren.'],
          keyHint: 'Beginnt mit AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Claude-Abo',
          tag: '',
          rebate: '',
          why: 'Du zahlst schon für Claude? Dann nutze dein Abo weiter — kein Schlüssel zum Kopieren, du meldest dich nur an.',
          steps: ['Im Assistenten die Claude-Anmeldung wählen.', 'Mit dem Claude-Konto anmelden und den Zugriff erlauben.', 'Fertig — dein Abo-Kontingent wird genutzt, du musst nichts dazukaufen.'],
          keyHint: 'Kein Schlüssel — du meldest dich an',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Ollama lokal',
          tag: '',
          rebate: '',
          why: 'Läuft ganz ohne Internet und kostenlos auf deinem eigenen Rechner. Braucht 8 GB Speicher oder mehr, und der Modell-Download dauert eine Weile.',
          steps: ['Ollama von ollama.com/download installieren.', 'Ein kleines Modell herunterladen (der Assistent schlägt eines vor).', 'OpenClaw auf die lokale Adresse http://127.0.0.1:11434 zeigen lassen.'],
          keyHint: 'Kein Schlüssel nötig',
          note: 'Diesen Weg unterstützt AiBOX noch nicht — richte ihn vorerst von Hand ein.',
        },
      ],
      tokensHubsPath: {
        tag: 'Empfohlen',
        why: 'Ein Schlüssel für 49 Modelle — Claude, GPT, Gemini und mehr. Ein Weiterleitungsdienst, der zu OpenAI und Anthropic passt, mit Guthaben, aufgeladen per USDT, WeChat oder Alipay.',
        steps: [
          'Auf tokenshubs.com/login registrieren oder anmelden.',
          'Auf der Seite Recharge aufladen — USDT (TRC20), WeChat und Alipay werden akzeptiert.',
          'Die Seite API keys öffnen, auf „New key“ klicken und die Zeichenkette ab sk-TH- kopieren.',
        ],
        keyHint: 'Beginnt mit sk-TH-…',
      },
    },
    faq: {
      heading: 'FAQ',
      items: [
        {
          q: 'Muss ich Befehle eintippen?',
          a: 'Nein. AiBOX läuft nur über Knöpfe und Klicks: OpenClaw auswählen, den Hinweisen folgen, den Schlüssel einfügen, wenn danach gefragt wird. Ein Terminal öffnest du nie.',
        },
        {
          q: 'Ist OpenClaw kostenlos?',
          a: 'OpenClaw selbst ist kostenlos und quelloffen — du kannst es auch selbst installieren. Wer es über AiBOX installiert, braucht einen AiBOX-Aktivierungscode, denn der Code schaltet den Installer frei.',
        },
        {
          q: 'Wo liegt mein API-Schlüssel?',
          a: 'In der Konfigurationsdatei von OpenClaw auf deinem eigenen Rechner (~/.config/openclaw/openclaw.json5). Er läuft nie über uns — wir betreiben keinen Server, der ihn sehen könnte.',
        },
        {
          q: 'Mein Node.js ist zu alt — ändert AiBOX mein System?',
          a: 'AiBOX installiert eine passende aktuelle Node-Version neben deiner. Das Node, das du schon hast, bleibt unberührt.',
        },
        {
          q: 'Läuft es auf macOS?',
          a: 'OpenClaw läuft auf Windows und macOS, und AiBOX auch. Wähle dein System auf der Download-Seite — die macOS-Datei braucht macOS 12 oder neuer.',
          link: { href: '/download/', label: 'Zur Download-Seite' },
        },
        {
          q: 'Windows meldet „Unbekannter Herausgeber“ — ist das schlimm?',
          a: 'Da tut SmartScreen seine Arbeit bei nicht signierten Apps: Windows hat diese Datei einfach noch nie gesehen. Vier Klicks, und du bist durch.',
          link: { href: '/guides/smartscreen/', label: 'SmartScreen-Anleitung öffnen' },
        },
      ],
    },
    changelog: {
      heading: 'Versionen und Updates',
      versionH: 'Aktuelle Version',
      updatedH: 'App-Katalog zuletzt aktualisiert',
      upstreamH: 'Ursprungsprojekte',
      dailyNote: 'Version und Prüfsummen werden alle 6 Stunden automatisch neu geprüft — veröffentlicht das Ursprungsprojekt etwas Neues, zieht diese Seite mit.',
      releases: 'Veröffentlichungen des Ursprungsprojekts',
      unknown: 'nicht verfügbar',
    },
    feedback: {
      heading: 'Stimmt etwas nicht?',
      body: 'Ein kaputter Schritt, eine Fehlermeldung, ein Tippfehler — nutze die Feedback-Seite oder schreibe eine E-Mail, dann liest ein Mensch es.',
      cta: 'Feedback-Seite öffnen',
    },
  },
};
export default part;
