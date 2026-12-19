// 内容页片段：giveaway · de
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Kostenloser Aktivierungscode-Drop",
  "lede": "Bei jedem Drop wird eine begrenzte Zahl Aktivierungscodes freigegeben. Bestehen Sie die kurze Menschenprüfung und tippen Sie einmal – nur die Person, die den Code erhält, sieht ihn. Wer zuerst kommt, mahlt zuerst.",
  "status": {
    "loading": "Drop-Status wird geprüft…",
    "none": "Derzeit läuft kein Drop. Schauen Sie bald wieder vorbei.",
    "scheduled": "Nächster Drop startet in",
    "active": "Drop läuft — wer zuerst kommt, mahlt zuerst",
    "paused": "Drop pausiert — schauen Sie bald wieder vorbei",
    "ended": "Dieser Drop ist beendet",
    "soldOut": "Alle Codes dieses Drops sind vergeben",
    "unavailable": "Der Drop-Dienst ist vorübergehend nicht erreichbar. Bitte gleich neu laden.",
    "turnstileMissing": "Die Menschenprüfung ist noch nicht eingerichtet, daher ist die Ausgabe vorübergehend geschlossen.",
    "turnstileLoading": "Menschenprüfung wird geladen…"
  },
  "labels": {
    "masked": "Der Code erscheint nur für die Gewinnerperson – niemand sonst sieht ihn",
    "maskedHint": "Ein Tippen = ein Code. Wer zuerst kommt, mahlt zuerst.",
    "remaining": "Noch da",
    "claimed": "Vergeben",
    "activated": "Davon aktiviert",
    "unit": "Codes",
    "dailyRule": "{{daily}} Codes pro Tag · {{days}} Tag(e)",
    "nextDrop": "Nächste Runde: {{time}}",
    "startsAt": "Erste Runde: {{time}}",
    "latestClaimed": "Letzter Code: vergeben — wartet auf Aktivierung in AiBOX",
    "latestActivated": "Letzter Code: aktiviert ✓",
    "latestNone": "Noch kein Code vergeben — seien Sie die/der Erste",
    "verified": "Geprüft",
    "verifying": "Wird geprüft…",
    "turnstileHint": "Kurze Menschenprüfung gegen Bots. Dauert eine Sekunde.",
    "beforeStart": "Der Drop hat noch nicht begonnen. Der Countdown läuft.",
    "liveNow": "Jetzt verfügbar — zum Abholen tippen",
    "waitNext": "Nächste Runde in"
  },
  "timezones": {
    "label": "Zeitzone der Anzeige",
    "hint": "Die Aktion wird vom Betreiber in Pekinger Zeit eingestellt; alle Zeiten auf dieser Seite werden in die gewählte Zone umgerechnet (Standard UTC).",
    "utc": "UTC",
    "beijing": "Peking",
    "tokyo": "Tokio",
    "london": "London",
    "berlin": "Berlin",
    "newYork": "New York",
    "losAngeles": "Los Angeles",
    "sydney": "Sydney"
  },
  "claim": {
    "badge": "Erwischt!",
    "button": "Code abholen",
    "busy": "Wird abgeholt…",
    "codeLabel": "Ihr Aktivierungscode",
    "codeHint": "Wird nur Ihnen und nur auf diesem Bildschirm einmal angezeigt. Kopieren Sie ihn jetzt – nach Verlassen oder Neuladen der Seite erscheint er nicht mehr.",
    "copy": "Code kopieren",
    "copied": "Kopiert",
    "stepsH": "In drei Schritten aktivieren",
    "steps": [
      "AiBOX öffnen → Einstellungen → Aktivierung.",
      "Diesen 8-stelligen Aktivierungscode in das Feld einfügen.",
      "Auf Aktivieren drücken. Dieser Rechner ist freigeschaltet; bewahren Sie den Code für eine spätere Wiederherstellung auf."
    ],
    "warning": "Geben Sie diesen Code nicht weiter. Ein Code schaltet nur einen Rechner frei – nutzt ihn jemand zuerst, funktioniert er für Sie nicht mehr."
  },
  "errors": {
    "turnstile-failed": "Die Menschenprüfung ist fehlgeschlagen. Bitte abschließen und erneut versuchen.",
    "rate-limited": "Zu viele Versuche aus Ihrem Netzwerk. Bitte {{minutes}} Minute(n) warten und erneut versuchen.",
    "session-required": "Ihre Seitensitzung ist abgelaufen. Seite neu laden und erneut prüfen.",
    "already-claimed": "Sie haben in diesem Drop bereits einen Code abgeholt. Lassen Sie den nächsten jemand anderem!",
    "ip-limit": "Dieses Netzwerk hat das Abhol-Limit für diesen Drop erreicht.",
    "daily-empty": "Die heutige Runde ist gerade vergriffen. Kommen Sie zur nächsten Ausgabezeit wieder.",
    "sold-out": "Alle Codes dieses Drops wurden abgeholt.",
    "not-started": "Der Drop hat noch nicht begonnen.",
    "paused": "Der Drop ist pausiert.",
    "ended": "Dieser Drop ist beendet.",
    "no-campaign": "Derzeit läuft kein Drop.",
    "bad-request": "Die Anfrage ging nicht durch. Seite neu laden und erneut versuchen.",
    "unavailable": "Der Drop-Dienst ist vorübergehend nicht erreichbar. Bitte gleich erneut versuchen.",
    "generic": "Etwas ist schiefgelaufen. Seite neu laden und erneut versuchen."
  },
  "rulesH": "So funktioniert der Drop",
  "rules": [
    "Die Tagesrunde wird täglich zur geplanten Zeit freigegeben (Anzeige in der gewählten Zeitzone; Standard UTC). Nicht abgeholte Codes bleiben verfügbar, bis sie weg sind.",
    "Menschenprüfung bestehen, dann „Code abholen“ tippen. Nur die abholende Person sieht den Code.",
    "Ein Code schaltet einen Rechner frei – in AiBOX → Einstellungen → Aktivierung eingeben.",
    "Gratis-Codes sind normale AiBOX-Aktivierungscodes in einer eigenen Charge; normal gekaufte oder ausgegebene Codes bleiben unberührt."
  ],
  "footerNote": "Ein Code für einen Rechner. Gratis-Codes sind normale AiBOX-Codes einer eigenen Charge und beeinflussen gekaufte Codes nicht. Der Betreiber stellt die Aktion in Pekinger Zeit ein; diese Seite rechnet alle Zeiten in die gewählte Zeitzone um (Standard UTC).",
  "back": "Zurück zur Startseite"
},
};
export default part;
