// 内容页译文（download / faq / apps / landing / chrome）——Deutsch
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.de.ts';
import part1 from './parts/privacy.de.ts';
import part2 from './parts/docs.de.ts';
import part3 from './parts/feedback.de.ts';
import part4 from './parts/smartscreen.de.ts';
import part5 from './parts/gatekeeper.de.ts';
import part6 from './parts/netcheck.de.ts';
import part7 from './parts/openclaw.de.ts';
import part9 from './parts/giveaway.de.ts';
import part8 from './parts/collections.de.ts';

const dict: PagesPartial = {
  download: {
    title: 'AiBOX herunterladen',
    lede: 'Eine Datei. Doppelklick, und sie läuft – nichts zu installieren, keine Administratorrechte, keine Änderungen am System. Beim ersten Start wird ein Aktivierungscode verlangt: ein Code schaltet einen Rechner frei, und Sie können ihn über die Feedback-Seite anfordern.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 Bit · portabel',
      cta: 'Für Windows herunterladen',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · portabel',
      cta: 'Für macOS herunterladen',
      help: 'macOS öffnet die App nicht? Die Gatekeeper-Anleitung lesen',
    },
    release: {
      heading: 'Diese Version',
      version: 'Version',
      file: 'Datei',
      size: 'Größe',
      sha: 'SHA-256',
      published: 'Veröffentlicht',
      copy: 'Kopieren',
      copied: 'Kopiert',
      checking: 'Neueste Version wird geladen…',
      live: 'live · GitHub-API',
      cached: 'zwischengespeichert · 5 Min.',
      snapshot: 'Stand beim Build',
      unavailable: 'Die Versionsdetails sind gerade nicht verfügbar – der Button oben funktioniert trotzdem.',
      allReleases: 'Alle Versionen auf GitHub',
      shaNote: 'Vergleichen Sie diesen Wert mit Ihrer heruntergeladenen Datei. Beide müssen genau übereinstimmen – wenn nicht, starten Sie die Datei nicht.',
    },
    gatekeeper: {
      heading: 'macOS öffnet die App nicht?',
      body: 'Das ist Gatekeeper bei einer App, die Apple noch nicht notariell geprüft hat. Mit wenigen Klicks ist sie offen – kein Terminal nötig.',
      cta: 'Zur Schritt-für-Schritt-Anleitung',
    },
    smartscreen: {
      heading: 'Windows meldet „unbekannter Herausgeber“?',
      body: 'Beim ersten Start einer heruntergeladenen Datei fragt Windows sicherheitshalber nach. Das ist keine Virenwarnung gegen AiBOX. Vier Klicks, dann sind Sie drin.',
      cta: 'Zur Schritt-für-Schritt-Anleitung',
    },
    integrity: {
      heading: 'So erkennen Sie, ob die Datei echt ist',
      body: 'Jede Release-Datei hat eine öffentliche SHA-256-Prüfsumme, oben auf dieser Seite. Außerdem prüft AiBOX jeden Download vor der Installation gegen das Manifest in der App.',
    },
    sources: {
      heading: 'Drei Download-Quellen',
      lede: 'Alle drei liefern dieselbe Datei mit derselben SHA-256. Beginnen Sie mit GitHub; wenn es langsam ist oder blockiert wird, nehmen Sie eine der beiden anderen.',
      default: 'Standard',
      github: 'GitHub',
      githubNote: 'Standard: direkt von unserer öffentlichen GitHub-Releases-Seite.',
      zenodo: 'Zenodo',
      zenodoNote: 'Ein Archiv für Open Science, das eine dauerhafte Kopie mit DOI aufbewahrt.',
      official: 'aibox.im',
      officialNote: 'Unser eigener Server – die Ersatzkopie auf dieser Website.',
    },
  },

  faq: {
    title: 'Häufige Fragen',
    lede: 'Klare Antworten auf die Fragen, die wirklich gestellt werden.',
    items: [
      {
        q: 'Muss ich Befehle tippen?',
        a: 'Nein. Alles läuft über Buttons und Klicks: App auswählen, Anweisungen folgen, API-Schlüssel einfügen, wenn danach gefragt wird. Ein Terminal öffnen Sie nie.',
      },
      {
        q: 'Ist das sicher? Wird mein API-Schlüssel geklaut?',
        a: 'Ihr Schlüssel wird direkt in die Konfigurationsdatei der App auf Ihrem eigenen Rechner geschrieben, und danach spricht die App selbst direkt mit Ihrem Anbieter. AiBOX lädt ihn nie hoch, und kein AiBOX-Server braucht ihn – wir könnten ihn nicht lesen, selbst wenn wir wollten. Der Download selbst ist überprüfbar: Jede Version veröffentlicht ihre SHA-256-Prüfsumme, und AiBOX kontrolliert sie, bevor irgendetwas installiert wird.',
      },
      {
        q: 'Braucht es Administratorrechte?',
        a: 'Nein. AiBOX ist portabel: kein Installer, keine Registry-Einträge, keine Admin-Abfragen. Es schreibt nur in seinen eigenen Datenordner und in die Apps, die es einrichtet.',
      },
      {
        q: 'Wie deinstalliere ich es?',
        a: 'Löschen Sie die AiBOX-Datei – das ist die ganze Deinstallation. Ihre Notizen liegen in einem kleinen Datenordner, den Sie ebenfalls löschen können. Die installierten Apps deinstallieren Sie in der jeweiligen App.',
        link: { href: '/feedback/', label: 'Etwas kaputt? Sagen Sie es uns' },
      },
      {
        q: 'Wo liegt mein API-Schlüssel?',
        a: 'In der Konfigurationsdatei der Ziel-App, in Ihrem Benutzerordner. Sie können sie jederzeit öffnen, ändern oder löschen. AiBOX lädt den Schlüssel nirgendwohin hoch.',
      },
      {
        q: 'Der Download ist langsam, oder die Installation bricht mit Netzwerkfehlern ab',
        a: 'Meist ein Erreichbarkeitsproblem im Netz. Ein kurzer Selbsttest hilft – zwei Minuten, und die meisten Fälle sind gelöst.',
        link: { href: '/guides/network-selfcheck/', label: 'Zum Netzwerk-Selbsttest' },
      },
      {
        q: 'Windows warnt vor „unbekanntem Herausgeber“ – ist das schlimm?',
        a: 'Das ist SmartScreen bei unsignierten Apps: Windows hat diese Datei einfach noch nie gesehen. Vier Klicks weiter, und die Prüfsumme oben beweist, dass die Datei von uns kommt.',
        link: { href: '/guides/smartscreen/', label: 'Zur SmartScreen-Anleitung' },
      },
      {
        q: 'macOS meldet „Der Entwickler kann nicht überprüft werden“ – kann ich es trotzdem öffnen?',
        a: 'Ja. Das ist Gatekeeper bei einer App, die Apple noch nicht notariell geprüft hat. Rechtsklick auf die App in Programme, Öffnen wählen, bestätigen, und falls es weiter blockt, einmal unter Datenschutz & Sicherheit erlauben. Danach fragt es nicht mehr.',
        link: { href: '/guides/gatekeeper/', label: 'Zur Gatekeeper-Anleitung' },
      },
      {
        q: 'Läuft es auf macOS?',
        a: 'Ja. Es gibt auch einen macOS-Build – macOS 12 oder neuer, auf Intel wie auf Apple Silicon, und dieselbe portable Datei: herunterladen, in Programme ziehen, fertig.',
        link: { href: '/download/', label: 'Zur Download-Seite' },
      },
      {
        q: 'Was kostet es?',
        a: 'Der Download ist kostenlos, aber zum Freischalten auf einem Rechner braucht es einen Aktivierungscode (ein Code pro Gerät — anforderbar über die Feedback-Seite). Kein Abo, und nichts zu verlängern: Sie zahlen nur den Modellanbieter hinter Ihrem eigenen API-Schlüssel, und mit lokalem Ollama gar nichts.',
      },
      {
        q: 'Kann ich denselben Code auf einem zweiten Rechner nutzen?',
        a: 'Ein Code schaltet einen Rechner frei. Wenn Sie auf einen neuen PC umziehen, schreiben Sie uns über die Feedback-Seite – wir übertragen den Code, damit Sie sich keinen zweiten kaufen müssen.',
        link: { href: '/feedback/', label: 'Übertragung anfragen' },
      },
      {
        q: 'Wie bekomme ich eine Datei vom Handy auf den PC?',
        a: 'Öffnen Sie in AiBOX Einstellungen → Handy (ab 0.1.69); dort erscheint ein QR-Code. Scannen Sie ihn mit der Handykamera, öffnen Sie cryptokey.im im Browser des Handys – die beiden finden sich über Ihr eigenes WLAN, und die Datei geht direkt vom Handy auf den PC. Zu uns wird sie nie hochgeladen.',
      },
      {
        q: 'Etwas ist schiefgelaufen – was jetzt?',
        a: 'Wenn AiBOX einen Fehler anzeigt, drücken Sie auf diesem Bildschirm auf „Bericht senden“: Sie sehen zuerst, was gesendet wird, und Geheimnisse sind darin schon entfernt. Sie können auch die Diagnosedatei exportieren und sie uns per E-Mail schicken. Das liest ein Mensch.',
        link: { href: '/feedback/', label: 'So melden Sie ein Problem' },
      },
    ],
  },

  apps: {
    title: 'App-Katalog',
    lede: 'Alles, was AiBOX für Sie installieren kann – Schwierigkeit, Plattformen und Status auf einen Blick.',
    sourceLive: 'live · aus dem Registry',
    sourceFallback: 'Platzhalter · Registry nicht erreichbar',
    sourceNote: 'Die Daten kommen aus dem öffentlichen GitHub-Registry (aibox-registry) und werden täglich neu geprüft.',
    empty: 'Noch keine Apps veröffentlicht – das Registry wird gerade noch gefüllt.',
    viewGuide: 'Anleitung ansehen',
    categories: {
      coding: 'Programmier-Assistenten',
      chat: 'Chat-Clients',
      'local-llm': 'Lokale Modelle',
      'local-server': 'Lokaler Server',
      audio: 'Audio',
      video: 'Video',
      'image-tool': 'Bildwerkzeuge',
      notes: 'Besprechungsnotizen',
      translate: 'Übersetzung',
      knowledge: 'Wissen & Notizen',
      media: 'Medien & Kreatives',
      agent: 'Agenten & Gateways',
      devtool: 'Entwicklungswerkzeuge',
      automation: 'Automatisierung',
      productivity: 'Produktivität',
      utility: 'Dienstprogramme',
      other: 'Sonstiges',
    },
    searchPlaceholder: 'Apps durchsuchen – Name oder Kategorie…',
    noMatches: 'Nichts gefunden – anderes Wort probieren oder die Suche leeren.',
    clear: 'Leeren',
    ctaH: 'Soll etwas installiert werden?',
    cta: 'AiBOX herunterladen',
  },

  landing: {
    hero: {
      eyebrow: 'App-Anleitung',
      cta: 'AiBOX herunterladen',
      jumpReq: 'Systemanforderungen',
      jumpGuide: 'Installationsanleitung',
      back: 'Zurück zum Katalog',
      iconNote: 'Icon aus dem Registry',
    },
    requirements: {
      heading: 'Systemanforderungen',
      nodeH: 'Node.js-Versionen',
      bundledH: 'Keine zusätzliche Laufzeit nötig',
      bundled: 'Diese App bringt alles mit – kein Node.js, Python oder eine andere Laufzeit zu installieren.',
      rec: 'Empfohlen',
      ok: 'Unterstützt',
      bad: 'Nicht unterstützt',
      nodeNote: 'Fehlt Ihre Version oder ist sie zu alt? AiBOX installiert ein unterstütztes Node.js daneben und lässt Ihre bestehende Installation unangetastet.',
      osH: 'Plattformen',
      dataH: 'Konfiguration & Daten',
      configH: 'Konfigurationsdatei',
      dataNote: 'Alles bleibt auf Ihrem Rechner – nichts wird hochgeladen. Zum Deinstallieren diese Ordner löschen.',
      updatedH: 'Registry-Daten aktualisiert',
      placeholder: 'Platzhalter · Registry nicht erreichbar',
    },
    install: {
      heading: 'In drei Schritten installiert',
      steps: [
        {
          t: 'AiBOX installieren',
          d: 'Eine portable Datei für Windows und macOS. Doppelklick, und sie läuft – kein Installer, keine Administratorrechte. Beim ersten Start wird ein Aktivierungscode verlangt: ein Code schaltet einen Rechner frei, und Sie können ihn über die Feedback-Seite anfordern.',
          cta: 'Zum Download',
        },
        {
          t: '{name} auswählen',
          d: 'Öffnen Sie den App-Katalog von AiBOX, suchen Sie {name} und klicken Sie auf Installieren. AiBOX prüft, was Ihr Rechner schon hat, und installiert nur, was fehlt.',
          cta: '',
        },
        {
          t: 'Dem Assistenten folgen',
          d: 'AiBOX prüft den Download. Bietet der Desktop-Assistent eine Konfiguration für Ihre App, Ihr System und Ihren Anbieter an, prüfen und bestätigen Sie sie dort. Bei manueller Einrichtung folgen Sie der Anleitung und tragen die Zugangsdaten in der App ein. Testen Sie die Verbindung anschließend in der App.',
          cta: '',
        },
      ],
      done: 'Eingerichtet, bis es läuft.',
      manual: 'Lieber von Hand? Die vollständige Anleitung steht direkt darunter.',
      manualCta: 'Anleitung lesen',
    },
    guide: {
      heading: 'Installationsanleitung',
      lede: 'Dieselben Schritte in Schriftform – im eigenen Tempo.',
      empty: 'Die schriftliche Anleitung zu dieser App wird noch vorbereitet. Die drei Schritte oben bringen Sie schon ans Ziel.',
    },
    providers: {
      heading: 'Modell / API-Schlüssel einrichten',
      lede: 'Hier sehen Sie die verfügbaren Anbieter. Nutzen Sie den Desktop-Assistenten, wenn er eine passende Konfiguration anbietet, oder folgen Sie der App-Anleitung, um lokal einzurichten.',
      local: 'Lokales Modell – kein API-Schlüssel nötig.',
      oauth: 'Melden Sie sich stattdessen mit Ihrem Konto an – kein Schlüssel zum Kopieren.',
      apiKey: 'Sie brauchen einen API-Schlüssel vom Anbieter.',
      getKey: 'Schlüssel holen',
      sharedWith: 'Derselbe Schlüssel gilt auch für {count} weitere Apps hier.',
      writtenTo: 'Konfigurationspfad aus dem Katalog',
      tokensHubsDesc: 'OpenAI- und Anthropic-kompatible API – ein Schlüssel für 49 Modelle, Guthaben nach Verbrauch.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Claude-Abo',
        ollama: 'Ollama (lokal)',
        'openai-compatible': 'Jeder OpenAI-kompatible Endpunkt',
        'nous-portal': 'Nous Portal',
        custom: 'Eigener Endpunkt',
      },
    },
    faq: {
      heading: 'Häufige Fragen',
      items: [
        {
          q: 'Auf welchen Plattformen läuft {name}?',
          a: 'Läuft auf {platforms} – installieren Sie es mit AiBOX auf jeder davon.',
        },
        {
          q: 'Wie schwierig ist {name} zu installieren?',
          a: 'Schwierigkeit {difficulty} von 5. AiBOX übernimmt Download und Einrichtung; Sie klicken sich durch den Assistenten und fügen einen Schlüssel ein, wenn die App einen braucht.',
        },
        {
          q: 'Wo legt {name} meine Daten ab?',
          a: 'Alles bleibt auf Ihrem Rechner: {dataPaths}. Zum Deinstallieren diese Ordner löschen – nichts wird je hochgeladen.',
        },
        {
          q: 'Etwas funktioniert nicht?',
          a: 'Ein veralteter Schritt, eine unverständliche Fehlermeldung, ein Tippfehler – sagen Sie es uns, wir korrigieren diese Seite.',
          link: { href: '/feedback/', label: 'Problem melden' },
        },
      ],
    },
    changelog: {
      heading: 'Version & Updates',
      versionH: 'Aktuelle Version',
      updatedH: 'Registry-Daten aktualisiert',
      upstreamH: 'Vorgelagerte Projekte',
      dailyNote: 'Versionsnummern prüft unsere Sonde alle 6 Stunden neu – liefert das Upstream-Projekt eine neue Version, zieht diese Seite nach.',
      liveNew: 'neuere Version · gerade geprüft',
      liveNote: 'Seitendaten gebaut am {stamp}; beim Öffnen prüft Ihr Browser die neueste Version erneut.',
      unknown: 'nicht verfügbar',
    },
    feedback: {
      heading: 'Fragen oder Probleme?',
      body: 'Ein falscher Schritt, eine unklare Fehlermeldung, ein Tippfehler – nutzen Sie die Feedback-Seite oder schreiben Sie eine E-Mail, dann sieht jemand nach.',
      cta: 'Feedback-Seite öffnen',
    },
  },

  chrome: {
    skip: 'Zum Inhalt springen',
  },
};

export default {
  ...dict,
  ...part0,
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
} as PagesPartial;
