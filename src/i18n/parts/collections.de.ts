// 内容页片段：collections · Deutsch（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'KI-Werkzeuge zum Programmieren',
      lede: 'Sieben Wege, mit einer KI Code zu schreiben. Nehmen Sie den, der zu Ihrer Arbeitsweise passt.',
      sourceNote: 'Jedes Werkzeug unten wird von AiBOX installiert, mit geprüftem Download, unter Windows und macOS.',
      pickTitle: 'Welches soll ich nehmen?',
      viewGuide: 'Anleitung lesen',
      backToCatalog: 'Zurück zum ganzen App-Katalog',
      groups: [
        {
          title: 'Erweiterungen für Ihren vorhandenen Editor',
          note: 'Ihr Editor bleibt; die KI zieht dort ein.',
          items: {
            cline: {
              when: 'Sie arbeiten in VS Code und möchten einen vorsichtigen Agenten',
              detail: 'Ändert Dateien, führt Befehle aus und sieht im Web nach, fragt aber vor jedem Schritt.',
            },
            continue: {
              when: 'Sie möchten Vervollständigung und Chat nebeneinander',
              detail: 'Erweiterung für VS Code und JetBrains: Änderungen per Chat, Vervollständigung, Änderungen über mehrere Dateien.',
            },
          },
        },
        {
          title: 'Terminal und Editor als eigenes Programm',
          note: 'Diese bringen ihren eigenen Arbeitsbereich mit, statt sich in Ihren einzufügen.',
          items: {
            aider: {
              when: 'Sie arbeiten im Terminal und mit git',
              detail: 'Programmieren zu zweit in Ihrer Shell, mit Commits unterwegs. Funktioniert mit allen großen Modellen.',
            },
            zed: {
              when: 'Sie möchten einen schnellen Editor mit eingebauter KI',
              detail: 'Nativer Editor in Rust, startet sofort, mit Agentenbereich und Anschluss für externe Agenten.',
            },
            codex: {
              when: 'Sie möchten den Coding-Agenten von OpenAI',
              detail: 'Eine einzige, in sich geschlossene Datei zum Ausführen: Aufgabe übergeben, und sie ändert Code und führt Befehle aus.',
            },
            opencode: {
              when: 'Sie möchten eine Desktop-App und ein TUI im Terminal',
              detail: 'MIT-Lizenz, funktioniert mit OpenRouter, Anthropic oder einem lokalen Modell.',
            },
            pi: {
              when: 'Sie möchten einen Agenten-Werkzeugkasten, den Sie selbst formen',
              detail: 'Einheitliche Modellschnittstelle, Agenten-Schleife, TUI und Coding-CLI, in sich geschlossen, ohne Node.',
            },
          },
        },
      ],
      ctaH: 'Möchten Sie eines installieren?',
      cta: 'AiBOX herunterladen',
    },
    chatClients: {
      title: 'Mit KI chatten: welcher Client passt?',
      lede: 'Sechs Chat-Clients, die sich überhaupt nicht ähneln. Wählen Sie danach, was Sie damit wirklich tun wollen.',
      sourceNote: 'Jedes Werkzeug unten wird von AiBOX installiert, mit geprüftem Download, unter Windows und macOS.',
      pickTitle: 'Welches soll ich nehmen?',
      viewGuide: 'Anleitung lesen',
      backToCatalog: 'Zurück zum ganzen App-Katalog',
      groups: [
        {
          title: 'Chat für jeden Tag',
          note: 'Schlichte Chatfenster; der Anbieter lässt sich jederzeit wechseln.',
          items: {
            chatbox: {
              when: 'Sie möchten ein kleines, klares Chatfenster',
              detail: 'Leicht und einfach: den Schlüssel bringen Sie selbst mit, Ihre Gespräche bleiben auf Ihrem Rechner.',
            },
            'cherry-studio': {
              when: 'Sie möchten einen gut gemachten Arbeitsbereich auf dem Desktop',
              detail: 'Chat, Hilfe beim Programmieren und Übersetzen in einer App, mit vielen Anbietern gleichzeitig.',
            },
          },
        },
        {
          title: 'Volle Arbeitsbereiche',
          note: 'Mehr als Chatten: eigene Dokumente, mehrere Agenten gleichzeitig, Gedächtnis und MCP-Werkzeuge.',
          items: {
            lobechat: {
              when: 'Sie möchten möglichst viele Funktionen in einem Client',
              detail: 'Fünf Cloud-Anbieter plus Ollama lokal, dazu Chats mit mehreren Agenten, Gedächtnis und MCP-Werkzeuge.',
            },
            jan: {
              when: 'Es soll auch ohne Internet weiterlaufen',
              detail: 'Offline zuerst: Chats, Dokumente und Assistenten bleiben alle auf Ihrem Rechner.',
            },
            'anything-llm': {
              when: 'Sie möchten Fragen zu Ihren eigenen Dateien stellen',
              detail: 'Dokumente hineinlegen, und daraus wird eine private Wissensbasis; Antworten nennen ihre Quellen.',
            },
          },
        },
        {
          title: 'Rollenspiel',
          note: 'Gespräche, die von Figuren getragen werden, eine andere Aufgabe als «fragen und Antwort bekommen».',
          items: {
            sillytavern: {
              when: 'Sie möchten Geschichten, die von Figuren getragen werden',
              detail: 'Läuft lokal in Ihrem Browser. Braucht vorher Git und Node.js 18+, der einzige Vorbereitungsschritt hier.',
            },
          },
        },
      ],
      ctaH: 'Möchten Sie eines installieren?',
      cta: 'AiBOX herunterladen',
    },
    localModels: {
      title: 'KI-Modelle auf dem eigenen Rechner laufen lassen',
      lede: 'Kein API-Schlüssel, keine Monatsrechnung, keine Daten, die Ihren Rechner verlassen. Wählen Sie eine Engine, dann einen Client, der mit ihr spricht.',
      sourceNote: 'Jedes Werkzeug unten wird von AiBOX installiert, mit geprüftem Download, unter Windows und macOS.',
      pickTitle: 'Wie es zusammenspielt',
      viewGuide: 'Anleitung lesen',
      backToCatalog: 'Zurück zum ganzen App-Katalog',
      groups: [
        {
          title: 'Schritt 1: die Engine, die das Modell laufen lässt',
          note: 'Installieren Sie zuerst eine davon. Sie lädt die Modelldaten herunter und lässt das Modell auf Ihrem Rechner laufen.',
          items: {
            ollama: {
              when: 'Sie möchten den einfachsten Weg und die größte Modellauswahl',
              detail: 'Ein Befehl startet Tausende offener Modelle (Llama, Qwen, Gemma…). Auch die Grundlage für Bild- und Videowerkzeuge.',
            },
            gpt4all: {
              when: 'Sie möchten eine Desktop-App mit freundlicher Oberfläche',
              detail: 'Nomics Offline-App: chatten und lokale Dokumentbibliotheken aufbauen, ganz ohne API-Aufrufe.',
            },
            llamafile: {
              when: 'Es soll möglichst wenig Platz brauchen',
              detail: 'Mozillas Ein-Datei-Runner: eine ausführbare Datei plus eine GGUF-Datei, und schon läuft ein ganzer Chat-Server.',
            },
          },
        },
        {
          title: 'Schritt 2: die Clients, die sich damit verbinden',
          note: 'Sie sprechen mit einer lokalen Engine (Ollama) statt mit einer bezahlten Cloud-API.',
          items: {
            chatbox: {
              when: 'Sie möchten ein klares Chatfenster',
              detail: 'Chat-Client für den Desktop, der sich mit Ihren lokalen Ollama-Modellen und mit Cloud-Anbietern verbindet.',
            },
            'cherry-studio': {
              when: 'Sie möchten viele Anbieter an einer Stelle',
              detail: 'Desktop-Client für mehrere Modelle: Cloud-APIs und Ihre eigenen lokalen Modelle nebeneinander.',
            },
            lobechat: {
              when: 'Sie möchten einen Web-Chat, den Sie selbst betreiben',
              detail: 'Open-Source-Chatoberfläche, die auf Ihrem Rechner oder auf einem Server läuft.',
            },
          },
        },
      ],
      ctaH: 'Möchten Sie eines installieren?',
      cta: 'AiBOX herunterladen',
    },
  },
};
export default part;
