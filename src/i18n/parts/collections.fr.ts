// 内容页片段：collections · Français（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'Outils de code avec IA',
      lede: 'Sept façons de laisser une IA écrire du code avec vous. Prenez celle qui colle à votre façon de travailler.',
      sourceNote: 'Chaque outil ci-dessous s’installe avec AiBOX, sous Windows comme sous macOS, avec un téléchargement vérifié.',
      pickTitle: 'Lequel choisir ?',
      viewGuide: 'Lire le guide',
      backToCatalog: 'Retour au catalogue complet',
      groups: [
        {
          title: 'Des extensions pour votre éditeur actuel',
          note: 'Vous gardez votre éditeur ; l’IA vient s’installer dedans.',
          items: {
            cline: {
              when: 'Vous vivez dans VS Code et voulez un agent prudent',
              detail: 'Il modifie des fichiers, lance des commandes et va voir sur le web, mais demande avant chaque étape.',
            },
            continue: {
              when: 'Vous voulez la complétion et le chat côte à côte',
              detail: 'Extension pour VS Code et JetBrains : modifications par le chat, complétion, changements sur plusieurs fichiers.',
            },
          },
        },
        {
          title: 'Un terminal ou un éditeur à eux',
          note: 'Ils apportent leur propre espace de travail au lieu de s’installer dans le vôtre.',
          items: {
            aider: {
              when: 'Vous vivez dans le terminal et dans git',
              detail: 'On programme à deux dans votre shell, avec un commit au fil de l’eau. Marche avec tous les grands modèles.',
            },
            zed: {
              when: 'Vous voulez un éditeur rapide, avec l’IA intégrée',
              detail: 'Éditeur natif en Rust qui démarre instantanément, avec un panneau agent et la possibilité de brancher des agents externes.',
            },
            codex: {
              when: 'Vous voulez l’agent de code d’OpenAI',
              detail: 'Un seul fichier exécutable, autonome : donnez-lui une tâche, il modifie le code et lance les commandes.',
            },
            opencode: {
              when: 'Vous voulez une app de bureau et un TUI en terminal',
              detail: 'Sous licence MIT, fonctionne avec OpenRouter, Anthropic ou un modèle local.',
            },
            pi: {
              when: 'Vous voulez une boîte à outils d’agent que vous pouvez façonner',
              detail: 'Interface de modèles unifiée, boucle d’agent, TUI et CLI de code, le tout autonome, sans Node.',
            },
          },
        },
      ],
      ctaH: 'Vous en voulez un ?',
      cta: 'Télécharger AiBOX',
    },
    chatClients: {
      title: 'Discuter avec une IA : quel client choisir ?',
      lede: 'Six clients de chat qui ne se ressemblent pas du tout. Choisissez selon ce que vous voulez vraiment en faire.',
      sourceNote: 'Chaque outil ci-dessous s’installe avec AiBOX, sous Windows comme sous macOS, avec un téléchargement vérifié.',
      pickTitle: 'Lequel choisir ?',
      viewGuide: 'Lire le guide',
      backToCatalog: 'Retour au catalogue complet',
      groups: [
        {
          title: 'Le chat de tous les jours',
          note: 'De simples fenêtres de chat ; vous changez de fournisseur de modèle quand vous voulez.',
          items: {
            chatbox: {
              when: 'Vous voulez une petite fenêtre de chat, propre et nette',
              detail: 'Léger et simple : vous apportez votre clé, et vos conversations restent sur votre machine.',
            },
            'cherry-studio': {
              when: 'Vous voulez un espace de travail soigné sur le bureau',
              detail: 'Chat, aide au code et traduction dans une seule app, avec plusieurs fournisseurs connectés en même temps.',
            },
          },
        },
        {
          title: 'Des espaces de travail complets',
          note: 'Plus que du chat : vos documents, plusieurs agents à la fois, de la mémoire et des outils MCP.',
          items: {
            lobechat: {
              when: 'Vous voulez un maximum de fonctions dans un seul client',
              detail: 'Cinq fournisseurs cloud plus Ollama en local, avec des chats multi-agents, de la mémoire et des outils MCP.',
            },
            jan: {
              when: 'Vous voulez qu’il continue de marcher hors ligne',
              detail: 'Espace de travail hors ligne d’abord : chats, documents et assistants restent sur votre machine.',
            },
            'anything-llm': {
              when: 'Vous voulez poser des questions sur vos propres fichiers',
              detail: 'Déposez des documents, ils deviennent une base de connaissances privée, et les réponses citent leurs sources.',
            },
          },
        },
        {
          title: 'Jeu de rôle',
          note: 'Un chat mené par des personnages : un autre métier que « je pose une question, j’obtiens une réponse ».',
          items: {
            sillytavern: {
              when: 'Vous voulez des histoires menées par des personnages',
              detail: 'Tourne dans votre navigateur, en local. Il faut d’abord installer Git et Node.js 18+ : la seule étape de préparation ici.',
            },
          },
        },
      ],
      ctaH: 'Vous en voulez un ?',
      cta: 'Télécharger AiBOX',
    },
    localModels: {
      title: 'Faire tourner des modèles d’IA sur votre propre ordinateur',
      lede: 'Pas de clé API, pas d’abonnement mensuel, pas de données qui sortent de votre machine. Choisissez un moteur, puis un client pour lui parler.',
      sourceNote: 'Chaque outil ci-dessous s’installe avec AiBOX, sous Windows comme sous macOS, avec un téléchargement vérifié.',
      pickTitle: 'Comment ça s’assemble',
      viewGuide: 'Lire le guide',
      backToCatalog: 'Retour au catalogue complet',
      groups: [
        {
          title: 'Étape 1 : le moteur qui fait tourner le modèle',
          note: 'Installez-en un d’abord. Il télécharge les poids du modèle et le fait tourner sur votre machine.',
          items: {
            ollama: {
              when: 'Vous voulez le chemin le plus simple, et le plus grand choix de modèles',
              detail: 'Une commande fait tourner des milliers de modèles ouverts (Llama, Qwen, Gemma…). C’est aussi la base des outils d’image et de vidéo.',
            },
            gpt4all: {
              when: 'Vous voulez une app de bureau à l’interface agréable',
              detail: 'L’app hors ligne de Nomic : discuter et constituer des bibliothèques de documents locales, sans aucun appel à une API.',
            },
            llamafile: {
              when: 'Vous voulez encombrer le moins possible',
              detail: 'Le lanceur en un seul fichier de Mozilla : un exécutable plus un fichier GGUF, et vous avez un vrai serveur de chat.',
            },
          },
        },
        {
          title: 'Étape 2 : les clients qui s’y connectent',
          note: 'Ils parlent à un moteur local (Ollama) plutôt qu’à une API cloud payante.',
          items: {
            chatbox: {
              when: 'Vous voulez une fenêtre de chat nette',
              detail: 'Client de chat de bureau qui se connecte à vos modèles Ollama locaux comme aux fournisseurs cloud.',
            },
            'cherry-studio': {
              when: 'Vous voulez plusieurs fournisseurs au même endroit',
              detail: 'Client de bureau multi-modèles : les API cloud et vos propres modèles locaux, côte à côte.',
            },
            lobechat: {
              when: 'Vous voulez un chat web que vous hébergez vous-même',
              detail: 'Interface de chat open source que vous pouvez faire tourner sur votre machine ou sur un serveur.',
            },
          },
        },
      ],
      ctaH: 'Vous en voulez un ?',
      cta: 'Télécharger AiBOX',
    },
  },
};
export default part;
