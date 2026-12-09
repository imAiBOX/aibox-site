// 内容页片段：collections · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'Herramientas de código con IA',
      lede: 'Siete formas de dejar que una IA escriba código contigo. Elige la que encaje con tu forma de trabajar.',
      sourceNote: 'Cada herramienta de abajo se instala con AiBOX, en Windows y macOS, con una descarga verificada.',
      pickTitle: '¿Cuál elijo?',
      viewGuide: 'Leer la guía',
      backToCatalog: 'Volver al catálogo completo',
      groups: [
        {
          title: 'Complementos para el editor que ya usas',
          note: 'Tú te quedas con tu editor; la IA se instala dentro.',
          items: {
            cline: {
              when: 'Trabajas todo el día en VS Code y quieres un agente prudente',
              detail: 'Cambia archivos, ejecuta comandos y consulta la web, pero pregunta antes de cada paso.',
            },
            continue: {
              when: 'Quieres autocompletado y chat a la vez',
              detail: 'Complemento para VS Code y JetBrains: cambios por chat, autocompletado y cambios en varios archivos.',
            },
          },
        },
        {
          title: 'Terminal o editor propios',
          note: 'Traen su propio espacio de trabajo en vez de meterse en el tuyo.',
          items: {
            aider: {
              when: 'Vives en el terminal y en git',
              detail: 'Se programa en pareja dentro de tu shell, con commits sobre la marcha. Funciona con todos los modelos importantes.',
            },
            zed: {
              when: 'Quieres un editor rápido con la IA integrada',
              detail: 'Editor nativo en Rust que arranca al instante, con panel de agente y opción de conectar agentes externos.',
            },
            codex: {
              when: 'Quieres el agente de código de OpenAI',
              detail: 'Un solo archivo ejecutable y autónomo: le das una tarea y cambia el código y ejecuta comandos.',
            },
            opencode: {
              when: 'Quieres una app de escritorio y un TUI en el terminal',
              detail: 'Licencia MIT; funciona con OpenRouter, Anthropic o un modelo local.',
            },
            pi: {
              when: 'Quieres una caja de herramientas de agente que puedas moldear',
              detail: 'Interfaz de modelos unificada, bucle de agente, TUI y CLI de código, todo autónomo, sin Node.',
            },
          },
        },
      ],
      ctaH: '¿Quieres instalar alguno?',
      cta: 'Descargar AiBOX',
    },
    chatClients: {
      title: 'Chatear con IA: ¿qué cliente elijo?',
      lede: 'Seis clientes de chat que no se parecen en nada. Elige según lo que quieras hacer con ellos.',
      sourceNote: 'Cada herramienta de abajo se instala con AiBOX, en Windows y macOS, con una descarga verificada.',
      pickTitle: '¿Cuál elijo?',
      viewGuide: 'Leer la guía',
      backToCatalog: 'Volver al catálogo completo',
      groups: [
        {
          title: 'Chat del día a día',
          note: 'Ventanas de chat sencillas; cambias de proveedor de modelos cuando quieras.',
          items: {
            chatbox: {
              when: 'Quieres una ventana de chat pequeña y limpia',
              detail: 'Ligero y simple: tú pones la clave y tus conversaciones se quedan en tu equipo.',
            },
            'cherry-studio': {
              when: 'Quieres un espacio de trabajo cuidado en el escritorio',
              detail: 'Chat, ayuda con el código y traducción en una sola app, con varios proveedores conectados a la vez.',
            },
          },
        },
        {
          title: 'Espacios de trabajo completos',
          note: 'Más que chat: tus documentos, varios agentes a la vez, memoria y herramientas MCP.',
          items: {
            lobechat: {
              when: 'Quieres el máximo de funciones en un solo cliente',
              detail: 'Cinco proveedores en la nube más Ollama en local, con chats de varios agentes, memoria y herramientas MCP.',
            },
            jan: {
              when: 'Quieres que siga funcionando sin conexión',
              detail: 'Espacio de trabajo que funciona sin conexión ante todo: chats, documentos y asistentes se quedan en tu equipo.',
            },
            'anything-llm': {
              when: 'Quieres preguntar sobre tus propios archivos',
              detail: 'Sueltas documentos y se vuelven una base de conocimiento privada; las respuestas citan sus fuentes.',
            },
          },
        },
        {
          title: 'Juego de rol',
          note: 'Un chat guiado por personajes: otro trabajo distinto de «pregunto y me responden».',
          items: {
            sillytavern: {
              when: 'Quieres historias guiadas por personajes',
              detail: 'Funciona en tu navegador, en local. Antes hay que instalar Git y Node.js 18+: el único paso de preparación aquí.',
            },
          },
        },
      ],
      ctaH: '¿Quieres instalar alguno?',
      cta: 'Descargar AiBOX',
    },
    localModels: {
      title: 'Ejecutar modelos de IA en tu propio ordenador',
      lede: 'Sin clave API, sin cuota mensual y sin datos que salgan de tu equipo: elige un motor y luego un cliente que hable con él.',
      sourceNote: 'Cada herramienta de abajo se instala con AiBOX, en Windows y macOS, con una descarga verificada.',
      pickTitle: 'Cómo encaja todo',
      viewGuide: 'Leer la guía',
      backToCatalog: 'Volver al catálogo completo',
      groups: [
        {
          title: 'Paso 1: el motor que ejecuta el modelo',
          note: 'Instala primero uno de estos. Descarga los datos del modelo y lo ejecuta en tu equipo.',
          items: {
            ollama: {
              when: 'Quieres el camino más fácil y la mayor variedad de modelos',
              detail: 'Un comando ejecuta miles de modelos abiertos (Llama, Qwen, Gemma…). También es la base de las herramientas de imagen y vídeo.',
            },
            gpt4all: {
              when: 'Quieres una app de escritorio con una interfaz amable',
              detail: 'La app sin conexión de Nomic: chatear y crear bibliotecas de documentos locales, sin ninguna llamada a una API.',
            },
            llamafile: {
              when: 'Quieres ocupar el menor espacio posible',
              detail: 'El ejecutor de un solo archivo de Mozilla: un ejecutable más un archivo GGUF y ya tienes un servidor de chat completo.',
            },
          },
        },
        {
          title: 'Paso 2: los clientes que se conectan a él',
          note: 'Hablan con un motor local (Ollama) en lugar de una API de pago en la nube.',
          items: {
            chatbox: {
              when: 'Quieres una ventana de chat limpia',
              detail: 'Cliente de chat de escritorio que se conecta a tus modelos Ollama locales y también a proveedores en la nube.',
            },
            'cherry-studio': {
              when: 'Quieres muchos proveedores en un mismo sitio',
              detail: 'Cliente de escritorio para varios modelos: las API en la nube y tus modelos locales, uno al lado del otro.',
            },
            lobechat: {
              when: 'Quieres un chat web que alojas tú mismo',
              detail: 'Interfaz de chat de código abierto que puedes ejecutar en tu equipo o en un servidor.',
            },
          },
        },
      ],
      ctaH: '¿Quieres instalar alguno?',
      cta: 'Descargar AiBOX',
    },
  },
};
export default part;
