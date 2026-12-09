// Textos do site em português do Brasil. Chaves que faltarem caem para o inglês pelo mergeFallback do dict.ts.
const dictPt = {
  brand: 'AiBOX.im',
  brandSub: 'Caixa de ferramentas de IA portátil',
  nav: {
    home: 'Início',
    catalog: 'Apps',
    collections: 'Temas',
    topicCoding: 'Ferramentas de IA para código',
    topicLocalModels: 'Rodar modelos localmente',
    topicChatClients: 'Clientes de chat',
    download: 'Baixar',
    faq: 'Perguntas frequentes',
    about: 'Sobre',
    feedback: 'Comentários',
    privacy: 'Privacidade',
  },
  hero: {
    title: 'Instalado até funcionar.',
    lede: 'O AiBOX instala ferramentas de desktop para você — de um PC novinho até a primeira resposta real de um modelo. Sem terminal, sem direitos de administrador e sem ficar adivinhando o que digitar.',
    cta: 'Baixar o AiBOX',
    ctaHint: 'Windows · macOS · portátil, sem instalação',
    secondary: 'Ver o catálogo de apps',
    logoAlt: 'Logotipo do AiBOX.im — rosto de robô em pixels acima do nome AiBOX.im',
  },
  steps: {
    title: 'Três passos. Só isso.',
    items: [
      { t: 'Baixe o AiBOX', d: 'Um arquivo portátil por plataforma. Dê dois cliques e ele roda — sem instalador, sem pedido de administrador.' },
      { t: 'Escolha um app', d: 'Escolha no catálogo. O AiBOX confere o que a sua máquina já tem antes de mexer em qualquer coisa.' },
      { t: 'Siga os cliques', d: 'Ele instala na ordem certa, preenche sua chave de API e verifica se o app responde de verdade.' },
    ],
    done: 'concluído',
  },
  catalog: {
    title: 'Catálogo de apps',
    lede: 'Gerado no build a partir do repositório público aibox-registry — a mesma fonte de dados que o instalador lê.',
    sourceLive: 'ao vivo · do registry',
    sourceFallback: 'provisório · registry indisponível',
    difficulty: 'Dificuldade',
    platforms: 'Plataformas',
    status: 'Status',
    empty: 'Nenhum app publicado ainda — o registry ainda está sendo preenchido.',
    difficultyLevel: (n: number) => `${n} / 5`,
    // Emblemas de status (mesmo significado da versão em inglês)
    statusStable: 'estável',
    statusPreview: 'prévia',
    statusBuilding: 'em construção',
    statusPlanned: 'planejado',
    statusAvailable: 'disponível',
    statusReady: 'pronto',
    statusInstallable: 'instalável',
  },
  // Primeira tela da home (2026-12-09): recomendados + categorias + lista completa
  home: {
    recommended: {
      title: 'Comece por estes',
      lede: 'Escolhidos do catálogo pela popularidade e pela facilidade de colocar para rodar.',
      count: (n: number) => `${n} apps para começar`,
      cta: 'Ver todos os apps',
      reasons: {
        beginnerOneKey: 'começo mais fácil · uma chave para vários provedores',
        oneKey: 'uma chave funciona em vários provedores',
        beginner: 'dificuldade baixa — boa primeira instalação',
        popular: 'popular entre os usuários',
        general: 'pronto para usar assim que instalar',
      },
    },
    categories: {
      title: 'Navegar por categoria',
      lede: 'A mesma fonte de dados do instalador. As contagens são atualizadas a cada build.',
      all: 'Todos',
      jump: 'Ir para esta categoria',
    },
    allApps: {
      title: 'Todos os apps',
      count: (n: number) => `${n}`,
      open: 'Mostrar todos os apps',
      close: 'Ocultar a lista',
      hint: 'Todos os apps do catálogo, agrupados por categoria — tudo fica na página para os links funcionarem sem JavaScript.',
      searchPlaceholder: 'Buscar em todos os apps — nome ou categoria…',
      noMatches: 'Nada corresponde — tente outra palavra ou limpe a busca.',
      clear: 'Limpar',
      cta: 'Abrir a página completa do catálogo',
    },
  },
  footer: {
    note: 'Site estático, sem backend e sem cookies. Tráfego anônimo medido pelo Cloudflare Web Analytics (sem cookies).',
    copy: '© 2026 AiBOX.im · dados do GitHub, servidos como HTML estático.',
    independent:
      'O Aibox é um projeto comunitário independente e não tem vínculo com os apps oficiais listados.',
    github: 'GitHub',
    linksTitle: 'Páginas',
    builtAt: 'Gerado em',
    staleHint: 'Vendo dados antigos? Atualize',
  },
  labels: {
    viewGuide: 'Ver o guia',
    appFolder: 'a pasta do próprio app',
    officialBrandMark: 'marca oficial',
    statsPaused: 'Estatísticas pausadas',
  },
  notice: {
    untranslated: (name: string) =>
      `Esta página ainda não foi traduzida para ${name} — mostrando em inglês por enquanto.`,
    englishVersion: 'English',
    /** Aviso de versão antiga no topo da página de download (texto original movido para cá) */
    downloadUpgrade:
      'Se você usa o AiBOX v0.1.20 ou anterior, atualize antes. Até lá, siga as instruções oficiais de desinstalação do OpenClaw, Cline, Continue, Pi ou Nanobot. Evite desinstalar ou reinstalar esses apps de dentro do AiBOX.',
  },
  // Títulos/descrições de SEO (duas por página)
  seo: {
    home: {
      title: 'AiBOX - Instalado até funcionar | aibox.im',
      desc: 'O AiBOX instala ferramentas de IA para desktop para você: verifica o PC, instala na ordem, grava sua chave de API e prova que funciona. Portátil, sem direitos de administrador.',
    },
    apps: {
      title: 'Catálogo de apps - ferramentas de IA que o AiBOX instala para você | aibox.im',
      desc: 'O catálogo do AiBOX: dificuldade, plataformas e status num relance. Os dados vêm do registry no GitHub, verificado todo dia.',
    },
    collections: {
      coding: {
        title: 'Qual ferramenta de IA para programar escolher? — instale com o AiBOX | aibox.im',
        desc: 'Sete ferramentas de IA para programar comparadas: a que vive dentro do VS Code, a que vive no seu terminal, o editor com IA embutida. Todas instaláveis com o AiBOX.',
      },
      localModels: {
        title: 'Rode modelos de IA no seu próprio computador — instale com o AiBOX | aibox.im',
        desc: 'Rode modelos de IA abertos no seu próprio computador — sem chave de API, sem conta, sem dados saindo da sua máquina. Escolha um motor e depois um cliente que converse com ele.',
      },
      chatClients: {
        title: 'Converse com a IA — escolha seu cliente | aibox.im',
        desc: 'Seis clientes de chat com IA comparados: janelas do dia a dia, ambientes completos com memória e ferramentas MCP, e front-ends de roleplay. Todos instaláveis com o AiBOX.',
      },
    },
    download: {
      title: 'Baixar o AiBOX - builds portáteis para Windows e macOS com checksums | aibox.im',
      desc: 'Baixe o build portátil do AiBOX para Windows ou macOS — sem instalador, sem direitos de administrador. Inclui versão, checksum SHA-256 e os guias de SmartScreen / Gatekeeper.',
    },
    faq: {
      title: 'Perguntas frequentes - instalar apps de IA sem terminal | aibox.im',
      desc: 'Respostas diretas: preciso de terminal, é seguro, direitos de administrador, como desinstalar, onde fica sua chave de API, problemas de rede.',
    },
    about: {
      title: 'Sobre o AiBOX - um projeto comunitário independente | aibox.im',
      desc: 'O que o AiBOX é e o que não é: um instalador independente, de código aberto e portátil, que faz as ferramentas de IA para desktop funcionarem de verdade.',
    },
    feedback: {
      title: 'Comentários - issues no GitHub e e-mail | aibox.im',
      desc: 'Encontrou um bug ou uma instalação que não termina? Abra uma issue no GitHub ou escreva para hi@aibox.im — um diagnóstico sem dados sensíveis ajuda mais.',
    },
    privacy: {
      title:
        'Privacidade - sem cookies, contagens anônimas, sua chave nunca passa por nós | aibox.im',
      desc: 'Privacidade do AiBOX: sem cookies, sua chave de API fica na sua máquina, os registros ficam locais — e aqui está exatamente o que o registro de uso anônimo coleta e como desligá-lo.',
    },
    gatekeeper: {
      title:
        'O macOS bloqueou o app - abrir com o botão direito em quatro passos | aibox.im',
      desc: '“O macOS não pode verificar o desenvolvedor” em quatro passos: botão direito → Abrir → permitir em Privacidade e Segurança → pronto. Por que acontece e como conferir o checksum.',
    },
    smartscreen: {
      title:
        'Aviso do SmartScreen do Windows - continue a instalação em quatro passos | aibox.im',
      desc: '“O Windows protegeu seu PC” em quatro passos: Mais informações → Executar assim mesmo → confirmar → abrir. Com verificação SHA-256.',
    },
    netcheck: {
      title: 'Autodiagnóstico de rede - downloads lentos e erros de instalação | aibox.im',
      desc: 'Download lento ou erro de rede no meio da instalação? Cinco verificações: internet, acesso ao GitHub, outra rede, deixar o AiBOX trocar de espelho, exportar diagnóstico.',
    },
    openclaw: {
      title: 'Guia de instalação do OpenClaw 2026 - configurar sem terminal | aibox.im',
      // A contagem e a lista vêm da página, conforme os cartões reais
      desc: (pathCount: number, pathNames: string) =>
        `Guia de instalação do OpenClaw: três passos para instalar, configuração da chave de API em ${pathCount} caminhos (${pathNames}), requisitos do sistema e perguntas frequentes.`,
    },
    // Página de destino genérica de app (gerada pelo registry): {name} = nome do app
    landing: {
      title: (name: string) => `${name} - guia de instalação e configuração | aibox.im`,
      desc: (name: string, tagline: string) =>
        `${name}: três passos para instalar e configurar — ${tagline || 'requisitos do sistema, configuração do modelo e perguntas frequentes numa página só.'}`,
      descShort: (raw: string) => `${raw} — requisitos do sistema, versões e perguntas frequentes.`,
    },
  },
};

export default dictPt;
