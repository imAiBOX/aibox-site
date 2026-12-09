// 内容页片段：collections · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'collections'> = {
  collections: {
    coding: {
      title: 'Ferramentas de código com IA',
      lede: 'Sete jeitos de deixar uma IA escrever código com você. Escolha o que combina com o seu modo de trabalhar.',
      sourceNote: 'Cada ferramenta abaixo é instalada pelo AiBOX, no Windows e no macOS, com download verificado.',
      pickTitle: 'Qual devo escolher?',
      viewGuide: 'Ler o guia',
      backToCatalog: 'Voltar ao catálogo completo',
      groups: [
        {
          title: 'Extensões para o editor que você já usa',
          note: 'O editor continua o mesmo; a IA passa a morar nele.',
          items: {
            cline: {
              when: 'Você vive no VS Code e quer um agente cuidadoso',
              detail: 'Altera arquivos, executa comandos e consulta a web, mas pergunta antes de cada passo.',
            },
            continue: {
              when: 'Você quer autocompletar e conversa lado a lado',
              detail: 'Extensão para VS Code e JetBrains: alterações por conversa, autocompletar e mudanças em vários arquivos.',
            },
          },
        },
        {
          title: 'Terminal e editor próprios',
          note: 'Eles trazem o próprio espaço de trabalho em vez de entrar no seu.',
          items: {
            aider: {
              when: 'Você vive no terminal e no git',
              detail: 'Programação em dupla no seu shell, com commits pelo caminho. Funciona com todos os modelos principais.',
            },
            zed: {
              when: 'Você quer um editor rápido com IA embutida',
              detail: 'Editor nativo em Rust que abre na hora, com painel de agente e ligação a agentes externos.',
            },
            codex: {
              when: 'Você quer o agente de código da OpenAI',
              detail: 'Um único executável, autossuficiente: você passa uma tarefa e ele altera o código e executa comandos.',
            },
            opencode: {
              when: 'Você quer um app de desktop e um TUI no terminal',
              detail: 'Licença MIT; funciona com OpenRouter, Anthropic ou um modelo local.',
            },
            pi: {
              when: 'Você quer uma caixa de ferramentas de agente que dê para moldar',
              detail: 'Interface única de modelos, laço de agente, TUI e CLI de código, tudo autossuficiente, sem Node.',
            },
          },
        },
      ],
      ctaH: 'Quer instalar uma?',
      cta: 'Baixar o AiBOX',
    },
    chatClients: {
      title: 'Conversar com IA: qual cliente escolher?',
      lede: 'Seis clientes de conversa que não se parecem em nada. Escolha pelo que você realmente quer fazer com eles.',
      sourceNote: 'Cada ferramenta abaixo é instalada pelo AiBOX, no Windows e no macOS, com download verificado.',
      pickTitle: 'Qual devo escolher?',
      viewGuide: 'Ler o guia',
      backToCatalog: 'Voltar ao catálogo completo',
      groups: [
        {
          title: 'Conversa do dia a dia',
          note: 'Janelas de conversa simples; você troca de fornecedor de modelo quando quiser.',
          items: {
            chatbox: {
              when: 'Você quer uma janela de conversa pequena e limpa',
              detail: 'Leve e simples: você traz a sua chave e as conversas ficam no seu computador.',
            },
            'cherry-studio': {
              when: 'Você quer uma área de trabalho bem cuidada no desktop',
              detail: 'Conversa, ajuda com código e tradução em um só app, com vários fornecedores ligados ao mesmo tempo.',
            },
          },
        },
        {
          title: 'Áreas de trabalho completas',
          note: 'Mais que conversa: seus documentos, vários agentes ao mesmo tempo, memória e ferramentas MCP.',
          items: {
            lobechat: {
              when: 'Você quer o máximo de recursos em um só cliente',
              detail: 'Cinco fornecedores na nuvem mais o Ollama local, com conversas de vários agentes, memória e ferramentas MCP.',
            },
            jan: {
              when: 'Você quer que continue funcionando sem internet',
              detail: 'Área de trabalho que prioriza o modo offline: conversas, documentos e assistentes ficam no seu computador.',
            },
            'anything-llm': {
              when: 'Você quer perguntar sobre os seus próprios arquivos',
              detail: 'Você coloca documentos e eles viram uma base de conhecimento particular; as respostas citam as fontes.',
            },
          },
        },
        {
          title: 'RPG de texto',
          note: 'Conversa conduzida por personagens: um trabalho diferente de «perguntar e receber resposta».',
          items: {
            sillytavern: {
              when: 'Você quer histórias conduzidas por personagens',
              detail: 'Roda no seu navegador, localmente. Precisa antes de Git e Node.js 18+: o único passo de preparação aqui.',
            },
          },
        },
      ],
      ctaH: 'Quer instalar uma?',
      cta: 'Baixar o AiBOX',
    },
    localModels: {
      title: 'Rodar modelos de IA no seu próprio computador',
      lede: 'Sem chave API, sem mensalidade e sem dados saindo da sua máquina: escolha um motor e depois um cliente que converse com ele.',
      sourceNote: 'Cada ferramenta abaixo é instalada pelo AiBOX, no Windows e no macOS, com download verificado.',
      pickTitle: 'Como tudo se encaixa',
      viewGuide: 'Ler o guia',
      backToCatalog: 'Voltar ao catálogo completo',
      groups: [
        {
          title: 'Passo 1: o motor que roda o modelo',
          note: 'Instale um destes primeiro. Ele baixa os dados do modelo e o executa na sua máquina.',
          items: {
            ollama: {
              when: 'Você quer o caminho mais fácil e a maior variedade de modelos',
              detail: 'Um comando roda milhares de modelos abertos (Llama, Qwen, Gemma…). Também é a base das ferramentas de imagem e vídeo.',
            },
            gpt4all: {
              when: 'Você quer um app de desktop com interface amigável',
              detail: 'O app offline da Nomic: conversar e montar bibliotecas de documentos locais, sem nenhuma chamada a API.',
            },
            llamafile: {
              when: 'Você quer ocupar o mínimo de espaço possível',
              detail: 'O executor de arquivo único da Mozilla: um executável mais um arquivo GGUF e você tem um servidor de conversa completo.',
            },
          },
        },
        {
          title: 'Passo 2: os clientes que se conectam a ele',
          note: 'Eles falam com um motor local (Ollama) em vez de uma API paga na nuvem.',
          items: {
            chatbox: {
              when: 'Você quer uma janela de conversa limpa',
              detail: 'Cliente de conversa para desktop que se conecta aos seus modelos Ollama locais e também a fornecedores na nuvem.',
            },
            'cherry-studio': {
              when: 'Você quer muitos fornecedores num só lugar',
              detail: 'Cliente de desktop para vários modelos: as APIs na nuvem e os seus modelos locais, lado a lado.',
            },
            lobechat: {
              when: 'Você quer um chat web que você mesmo hospeda',
              detail: 'Interface de conversa de código aberto que roda na sua máquina ou num servidor.',
            },
          },
        },
      ],
      ctaH: 'Quer instalar uma?',
      cta: 'Baixar o AiBOX',
    },
  },
};
export default part;
