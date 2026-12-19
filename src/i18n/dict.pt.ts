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
    free: 'Códigos grátis',
    faq: 'Perguntas frequentes',
    about: 'Sobre',
    feedback: 'Comentários',
    privacy: 'Privacidade',
  },
  hero: {
    title: 'Instalado até funcionar.',
    lede: 'Quase toda ferramenta de IA entrega um tutorial escrito para quem já vive no terminal. O AiBOX faz essa parte no seu lugar: lê a sua máquina, instala o que falta na ordem certa, grava a sua chave — e continua até o app responder de verdade.',
    cta: 'Baixar o AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · portátil, sem direitos de administrador, sem cadastro',
    secondary: 'Ver o catálogo de apps',
    logoAlt: 'Logotipo do AiBOX.im — rosto de robô em pixels acima do nome AiBOX.im',
  },
  shots: {
    title: 'Veja como fica de verdade.',
    lede: 'Duas capturas de tela sem edição do AiBOX 0.1.73 no macOS. A mesma interface está no Windows.',
    catalogAlt: 'Tela “Escolher um app” do AiBOX: campo de busca, filtros de categoria com contagens e, no topo, 44 apps — todos liberados por um único código de ativação.',
    catalogCap: 'Escolha um app. Cada categoria traz uma contagem ao vivo; um único código de ativação libera o catálogo inteiro.',
    netsecAlt: 'Configurações › Rede e segurança do AiBOX no macOS: uma verificação em quatro linhas mostrando falha na resolução de DNS, com os botões Restaurar automático (recomendado) e Usar DNS público logo abaixo.',
    netsecCap: 'Configurações › Rede e segurança. Quatro linhas dizem o que está errado; quando um proxy mexe no DNS, um clique volta a máquina para o modo automático.',
  },
  steps: {
    title: 'Quatro passos. Só isso.',
    items: [
      { t: 'Baixe o AiBOX', d: 'Um arquivo portátil por plataforma. Dê dois cliques e ele roda — sem instalador, sem pedido de administrador.' },
      {
        t: 'Libere uma vez',
        d: 'Um código de ativação libera uma máquina. Cole uma vez: sem conta, sem assinatura, nada para renovar depois.',
      },
      { t: 'Escolha um app', d: 'Escolha no catálogo. O AiBOX confere o que a sua máquina já tem antes de mexer em qualquer coisa.' },
      { t: 'Siga os cliques', d: 'Ele instala na ordem certa, preenche a sua chave de API e só dá por concluído quando o app responde de verdade.' },
    ],
    done: 'concluído',
  },
  // Por que não seguir o tutorial e instalar sozinho: os três pontos onde as pessoas travam
  why: {
    title: 'Por que não simplesmente seguir o tutorial?',
    lede: 'Porque todo tutorial foi escrito para uma máquina que já está pronta. Estes são os três pontos em que as pessoas realmente travam — e o que o AiBOX faz no lugar.',
    cards: [
      {
        h: 'O tutorial supõe que a máquina já está pronta',
        p: 'Qual runtime, qual versão, em que pasta, qual variável — e se já houver uma versão antiga instalada? O AiBOX primeiro lê a máquina, descobre o que falta e instala só isso. O Node, o Python e o Git que você já usa ficam exatamente como estão.',
      },
      {
        h: 'Um sinal verde não é um app funcionando',
        p: 'O AiBOX envia um pedido de verdade pelo app que acabou de configurar e só então dá o serviço por terminado. Se nada voltar, ele diz qual passo falhou — em palavras simples, não num arquivo de log que você teria de ler.',
      },
      {
        h: 'Quando dá problema, o relato é um clique',
        p: 'Versão, passo, código de erro — você vê o texto completo antes de qualquer coisa ser enviada, e nós recebemos números em vez de um “não funciona”. Uma pessoa lê isso, e a correção sai na próxima versão.',
      },
    ],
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
      lede: 'Escolhas editoriais primeiro; caso contrário, ordenadas por downloads e instalações reais.',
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
    note: 'Não precisa de conta. Sem cookies de rastreamento.',
    copy: '© 2026 AiBOX.im · dados do catálogo vêm do GitHub, páginas geradas como HTML estático.',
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
      desc: 'O que o AiBOX é e o que não é: um projeto comunitário independente, portátil, que faz as ferramentas de IA para desktop funcionarem de verdade — com um checksum publicado para cada versão.',
    },
    feedback: {
      title: 'Comentários - e-mail e envio pelo app | aibox.im',
      desc: 'Encontrou um bug ou uma instalação que não termina? Use o relato com um clique no app ou escreva para hi@aibox.im — um diagnóstico sem dados sensíveis ajuda mais.',
    },
    giveaway: {
      title: "Distribuição gratuita de códigos de ativação | aibox.im",
      desc: "A cada rodada é liberado um lote limitado de códigos de ativação. Passe pela verificação humana, toque uma vez — só quem ganha vê o código. Quem chega primeiro leva.",
    },
    privacy: {
      title:
        'Privacidade - sem cookies, sem conta, sua chave nunca passa por nós | aibox.im',
      desc: 'Privacidade do AiBOX: sem cookies, sem conta, sua chave de API fica na sua máquina, os registros ficam locais e nada aqui identifica você.',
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
