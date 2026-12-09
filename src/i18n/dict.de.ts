// Deutsche Website-Texte. Fehlende Schlüssel ergänzt mergeFallback in dict.ts mit Englisch.
const dictDe = {
  brand: 'AiBOX.im',
  brandSub: 'Portable KI-Werkzeugkiste',
  nav: {
    home: 'Start',
    catalog: 'Apps',
    collections: 'Sammlungen',
    topicCoding: 'KI-Programmierwerkzeuge',
    topicLocalModels: 'Modelle lokal ausführen',
    topicChatClients: 'Chat-Clients',
    download: 'Download',
    faq: 'Häufige Fragen',
    about: 'Über AiBOX',
    feedback: 'Rückmeldung',
    privacy: 'Datenschutz',
  },
  hero: {
    title: 'Wir richten ein, bis es läuft.',
    lede: 'AiBOX übernimmt die Installation Ihrer Desktop-Werkzeuge. Vom frischen Rechner bis zur ersten Antwort des Modells. Ohne Terminal, ohne Administratorrechte und ohne Rätselraten, was als Nächstes zu tippen ist.',
    cta: 'AiBOX herunterladen',
    ctaHint: 'Windows · macOS · portabel, ohne Installation',
    secondary: 'App-Katalog ansehen',
    logoAlt: 'Logo von AiBOX.im – pixeliges Robotergesicht über dem Schriftzug AiBOX.im',
  },
  steps: {
    title: 'Drei Schritte. Mehr nicht.',
    items: [
      {
        t: 'AiBOX herunterladen',
        d: 'Eine portable Datei pro Plattform. Doppelklick, und es läuft. Kein Installer, keine Administratorabfrage.',
      },
      {
        t: 'App auswählen',
        d: 'Einfach aus dem Katalog nehmen. AiBOX sieht vorher nach, was auf diesem Rechner schon vorhanden ist.',
      },
      {
        t: 'Der Anleitung folgen',
        d: 'Der Reihe nach installieren, den API-Schlüssel einrichten und prüfen, ob die App wirklich antwortet.',
      },
    ],
    done: 'Fertig',
  },
  catalog: {
    title: 'App-Katalog',
    lede: 'Zur Build-Zeit aus dem öffentlichen Repository aibox-registry erzeugt – dieselbe Datenquelle, die der Installer liest.',
    sourceLive: 'Live · aus dem Registry geladen',
    sourceFallback: 'Platzhalter · Registry nicht erreichbar',
    difficulty: 'Schwierigkeit',
    platforms: 'Plattformen',
    status: 'Status',
    empty: 'Noch keine Apps veröffentlicht – das Registry wird gerade vorbereitet.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: 'Stabil',
    statusPreview: 'Vorschau',
    statusBuilding: 'In Arbeit',
    statusPlanned: 'Geplant',
    statusAvailable: 'Verfügbar',
    statusReady: 'Bereit',
    statusInstallable: 'Installierbar',
  },
  home: {
    recommended: {
      title: 'Damit würden wir anfangen',
      lede: 'Aus dem Katalog ausgewählt nach Beliebtheit und danach, wie leicht der Einstieg fällt.',
      count: (n: number) => `Diese ${n} zum Start`,
      cta: 'Alle Apps ansehen',
      reasons: {
        beginnerOneKey: 'Am einfachsten · ein Schlüssel für mehrere Anbieter',
        oneKey: 'Ein Schlüssel für mehrere Anbieter',
        beginner: 'Geringe Schwierigkeit, ideal als erste App',
        popular: 'Wird von vielen genutzt',
        general: 'Einmal installiert, sofort einsatzbereit',
      },
    },
    categories: {
      title: 'Nach Kategorie stöbern',
      lede: 'Dieselbe Datenquelle wie im Installer. Die Zahlen aktualisieren sich mit jedem Build.',
      all: 'Alle',
      jump: 'Zu dieser Kategorie springen',
    },
    allApps: {
      title: 'Alle Apps',
      count: (n: number) => `${n}`,
      open: 'Alle Apps anzeigen',
      close: 'Liste schließen',
      hint: 'Alle Apps des Katalogs nach Kategorie. Alles bleibt auf der Seite, damit Links auch ohne JavaScript funktionieren.',
      searchPlaceholder: 'Alle Apps durchsuchen – Name oder Kategorie…',
      noMatches: 'Nichts gefunden – versuchen Sie einen anderen Begriff oder leeren Sie die Suche.',
      clear: 'Leeren',
      cta: 'Katalogseite öffnen',
    },
  },
  footer: {
    note: 'Statische Seite. Kein Backend, keine Cookies. Anonyme Zugriffszahlen messen wir mit Cloudflare Web Analytics (ohne Cookies).',
    copy: '© 2026 AiBOX.im · Daten von GitHub, ausgeliefert als statisches HTML.',
    independent: 'Aibox ist ein unabhängiges Community-Projekt und steht in keiner Verbindung zu den offiziellen Anbietern der aufgeführten Apps.',
    github: 'GitHub',
    linksTitle: 'Seiten',
    builtAt: 'Build',
    staleHint: 'Sehen Sie veraltete Daten? Neu laden',
  },
  labels: {
    viewGuide: 'Anleitung ansehen',
    appFolder: 'Eigener Ordner der App',
    officialBrandMark: 'Offizielles Markenzeichen',
    statsPaused: 'Statistik pausiert',
  },
  notice: {
    untranslated: (name: string) => `Diese Seite ist noch nicht auf ${name} übersetzt. Sie wird derzeit auf Englisch angezeigt.`,
    englishVersion: 'English',
    downloadUpgrade:
      'Wenn Sie AiBOX v0.1.20 oder älter verwenden, aktualisieren Sie bitte zuerst. Bis dahin folgen Sie den offiziellen Deinstallationsanleitungen von OpenClaw, Cline, Continue, Pi und Nanobot. Deinstallieren oder installieren Sie diese Apps nicht aus AiBOX heraus.',
  },
  seo: {
    home: {
      title: 'AiBOX – einrichten, bis es läuft | aibox.im',
      desc: 'AiBOX richtet Ihre Desktop-KI-Werkzeuge für Sie ein: Es prüft den Rechner, installiert der Reihe nach, hinterlegt den API-Schlüssel und prüft, ob es wirklich funktioniert. Portabel, ohne Administratorrechte.',
    },
    apps: {
      title: 'App-Katalog – KI-Werkzeuge, die AiBOX installiert | aibox.im',
      desc: 'Der App-Katalog von AiBOX: Schwierigkeit, unterstützte Plattformen und Status auf einen Blick. Die Daten kommen aus dem Registry auf GitHub und werden täglich geprüft.',
    },
    collections: {
      coding: {
        title: 'Welches KI-Programmierwerkzeug? – mit AiBOX installieren | aibox.im',
        desc: 'Sieben KI-Programmierwerkzeuge im Vergleich: in VS Code, im Terminal, als Editor mit eingebauter KI. Alle lassen sich mit AiBOX installieren.',
      },
      localModels: {
        title: 'KI-Modelle auf dem eigenen Rechner ausführen – mit AiBOX installieren | aibox.im',
        desc: 'Offene KI-Modelle auf Ihrem Rechner. Kein API-Schlüssel, keine Monatsgebühr, Ihre Daten verlassen den Rechner nicht. Erst die Engine wählen, dann den Client, der sie ausführt.',
      },
      chatClients: {
        title: 'KI-Chat: welcher Client passt? | aibox.im',
        desc: 'Sechs KI-Chat-Clients im Vergleich: das Chatfenster für jeden Tag, der leistungsfähige Arbeitsbereich mit Gedächtnis und MCP-Werkzeugen, Frontends für Rollenspiele. Alle mit AiBOX installierbar.',
      },
    },
    download: {
      title: 'AiBOX herunterladen – portable Version für Windows / macOS mit Prüfsummen | aibox.im',
      desc: 'Laden Sie die portable AiBOX-Version für Windows oder macOS herunter. Kein Installer, keine Administratorrechte. Mit Version, SHA-256-Prüfsummen und Anleitungen zu SmartScreen / Gatekeeper.',
    },
    faq: {
      title: 'Häufige Fragen – KI-Apps ohne Terminal installieren | aibox.im',
      desc: 'Ehrliche Antworten: Brauche ich ein Terminal? Ist das sicher? Administratorrechte? Deinstallieren? Wo liegt der API-Schlüssel? Und was tun bei Netzwerkproblemen?',
    },
    about: {
      title: 'Über AiBOX – ein unabhängiges Community-Projekt | aibox.im',
      desc: 'Was AiBOX ist und was nicht: ein unabhängiger, quelloffener portabler Installer, der Desktop-KI-Werkzeuge wirklich zum Laufen bringt.',
    },
    feedback: {
      title: 'Rückmeldung – GitHub Issues und E-Mail | aibox.im',
      desc: 'Ein Fehler, eine Installation, die nicht fertig wird? Öffnen Sie ein Issue auf GitHub oder schreiben Sie an hi@aibox.im. Diagnosedaten ohne persönliche Angaben helfen uns.',
    },
    privacy: {
      title: 'Datenschutz – keine Cookies, anonyme Auswertung, Schlüssel bleiben bei Ihnen | aibox.im',
      desc: 'Datenschutz bei AiBOX: keine Cookies, API-Schlüssel bleiben auf Ihrem Rechner, Protokolle nur lokal. Wir erklären genau, was die anonyme Nutzungsstatistik erfasst und wie Sie sie abschalten.',
    },
    gatekeeper: {
      title: 'App lässt sich auf macOS nicht öffnen – vier Schritte mit Rechtsklick | aibox.im',
      desc: '„Der Entwickler kann nicht überprüft werden“ in vier Schritten lösen: Rechtsklick → Öffnen → in Datenschutz & Sicherheit erlauben → fertig. Warum es passiert und wie Sie die Prüfsumme kontrollieren.',
    },
    smartscreen: {
      title: 'Windows-SmartScreen-Warnung – in vier Schritten weiter installieren | aibox.im',
      desc: '„Windows hat Ihren PC geschützt“ in vier Schritten: Weitere Informationen → Trotzdem ausführen → bestätigen → öffnen. Auch die SHA-256-Prüfung ist beschrieben.',
    },
    netcheck: {
      title: 'Netzwerk-Selbsttest – langsamer Download, Netzwerkfehler mittendrin | aibox.im',
      desc: 'Langsamer Download oder Netzwerkfehler mitten in der Installation? Fünf Punkte prüfen: Internetverbindung, Erreichbarkeit von GitHub, anderes Netz versuchen, AiBOX den Spiegel wechseln lassen, Diagnosedaten exportieren.',
    },
    openclaw: {
      title: 'OpenClaw installieren 2026 – ohne Terminal einrichten | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `OpenClaw-Anleitung: in drei Schritten installiert, API-Schlüssel auf ${pathCount} Wegen hinterlegt (${pathNames}), dazu Systemanforderungen und häufige Fragen.`,
    },
    landing: {
      title: (name: string) => `${name} installieren und einrichten – Anleitung | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name}-Anleitung: in drei Schritten eingerichtet – ${tagline || 'Systemanforderungen, Modelleinrichtung und häufige Fragen auf einer Seite.'}`,
      descShort: (raw: string) => `${raw} – Systemanforderungen, Version, häufige Fragen.`,
    },
  },
};

export default dictDe;
