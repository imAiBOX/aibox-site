// 内容页译文（download / faq / apps / landing / chrome）——Português (Brasil)
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.pt.ts';
import part1 from './parts/privacy.pt.ts';
import part2 from './parts/docs.pt.ts';
import part3 from './parts/feedback.pt.ts';
import part4 from './parts/smartscreen.pt.ts';
import part5 from './parts/gatekeeper.pt.ts';
import part6 from './parts/netcheck.pt.ts';
import part7 from './parts/openclaw.pt.ts';
import part9 from './parts/giveaway.pt.ts';
import part8 from './parts/collections.pt.ts';

const dict: PagesPartial = {
  download: {
    title: 'Baixar o AiBOX',
    lede: 'Um arquivo só. Clique duas vezes e ele roda — nada para instalar, sem direitos de administrador e sem mexer no seu sistema. No primeiro uso ele pede um código de ativação: um código libera uma máquina, e você pode pedir o seu pela página de feedback.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 bits · portátil',
      cta: 'Baixar para Windows',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · portátil',
      cta: 'Baixar para macOS',
      help: 'O macOS não abre o app? Veja o guia do Gatekeeper',
    },
    release: {
      heading: 'Esta versão',
      version: 'Versão',
      file: 'Arquivo',
      size: 'Tamanho',
      sha: 'SHA-256',
      published: 'Publicado em',
      copy: 'Copiar',
      copied: 'Copiado',
      checking: 'Buscando a versão mais recente…',
      live: 'ao vivo · GitHub API',
      cached: 'em cache · 5 min',
      snapshot: 'registro do momento do build',
      unavailable: 'Os detalhes da versão não estão disponíveis agora — o botão acima continua funcionando.',
      allReleases: 'Todas as versões no GitHub',
      shaNote: 'Compare com o arquivo que você baixou. Os dois têm de ser idênticos — se não forem, não execute o arquivo.',
    },
    gatekeeper: {
      heading: 'O macOS não abre o app?',
      body: 'É o Gatekeeper conferindo um app que a Apple ainda não notarizou. Alguns cliques resolvem, sem terminal.',
      cta: 'Ver o passo a passo',
    },
    smartscreen: {
      heading: 'O Windows diz “editor desconhecido”?',
      body: 'Na primeira vez que você executa um arquivo baixado, o Windows pede uma confirmação. Não é um aviso de vírus sobre o AiBOX. Quatro cliques e pronto.',
      cta: 'Ver o passo a passo',
    },
    integrity: {
      heading: 'Como saber se o arquivo é verdadeiro',
      body: 'Cada arquivo publicado tem um checksum SHA-256 público, mostrado aqui em cima. O AiBOX também confere cada download contra o manifesto integrado no app antes de instalar.',
    },
    sources: {
      heading: 'Três lugares para baixar',
      lede: 'Os três servem o mesmo arquivo, com o mesmo SHA-256. Comece pelo GitHub; se estiver lento ou bloqueado, escolha um dos outros dois.',
      default: 'Padrão',
      github: 'GitHub',
      githubNote: 'Padrão. Direto da nossa página pública de GitHub Releases.',
      zenodo: 'Zenodo',
      zenodoNote: 'Um arquivo de ciência aberta que mantém uma cópia permanente com DOI.',
      official: 'aibox.im',
      officialNote: 'Nosso próprio servidor — a cópia de reserva hospedada neste site.',
    },
  },

  faq: {
    title: 'Perguntas frequentes',
    lede: 'Respostas diretas às perguntas que as pessoas realmente fazem.',
    items: [
      {
        q: 'Preciso digitar comandos?',
        a: 'Não. Tudo é botão e clique: escolha um app, siga as instruções e cole sua API key quando pedirem. Você nunca abre um terminal.',
      },
      {
        q: 'É seguro? Vai roubar minha API key?',
        a: 'Sua chave é gravada direto no arquivo de configuração do próprio app, no seu computador, e é o app que fala com o seu provedor. O AiBOX nunca envia essa chave, e nenhum servidor do AiBOX precisa dela — não teríamos como lê-la nem se quiséssemos. O próprio download é verificável: cada versão publica seu checksum SHA-256, e o AiBOX o confere antes de instalar qualquer coisa.',
      },
      {
        q: 'Precisa de direitos de administrador?',
        a: 'Não. O AiBOX é portátil: sem instalador, sem mexer no registro do sistema, sem pedido de administrador. Ele só grava na própria pasta de dados e nos apps que configura.',
      },
      {
        q: 'Como desinstalo?',
        a: 'Apague o arquivo do AiBOX — a desinstalação é só isso. Ele guarda as anotações numa pastinha de dados que você também pode apagar. Já os apps que você instalou são removidos dentro de cada app.',
        link: { href: '/feedback/', label: 'Deu problema? Fale com a gente' },
      },
      {
        q: 'Onde fica minha API key?',
        a: 'No arquivo de configuração do app de destino, dentro da sua própria pasta de usuário. Você pode abrir, editar ou apagar quando quiser. O AiBOX nunca envia isso para lugar nenhum.',
      },
      {
        q: 'O download está lento, ou a instalação para em erro de rede',
        a: 'Normalmente é um problema de alcance de rede. Existe uma autoverificação curta — leva dois minutos e resolve a maioria dos casos.',
        link: { href: '/guides/network-selfcheck/', label: 'Abrir a verificação de rede' },
      },
      {
        q: 'O Windows avisa “editor desconhecido” — isso é ruim?',
        a: 'É o SmartScreen fazendo o trabalho dele com apps sem assinatura: o Windows simplesmente nunca viu esse arquivo. Quatro cliques resolvem, e o checksum aqui em cima prova que o arquivo é nosso.',
        link: { href: '/guides/smartscreen/', label: 'Abrir o guia do SmartScreen' },
      },
      {
        q: 'O macOS diz que “não consegue verificar o desenvolvedor” — ainda posso abrir?',
        a: 'Pode. É o Gatekeeper conferindo um app que a Apple ainda não notarizou. Clique com o botão direito nele em Aplicativos e escolha Abrir, confirme e, se ainda bloquear, libere uma vez em Privacidade e Segurança. Ele não pergunta de novo.',
        link: { href: '/guides/gatekeeper/', label: 'Abrir o guia do Gatekeeper' },
      },
      {
        q: 'Funciona no macOS?',
        a: 'Funciona. Também existe uma versão para macOS — macOS 12 ou mais recente, roda em Intel e em Apple Silicon, e é o mesmo arquivo portátil: baixe, arraste para Aplicativos, pronto.',
        link: { href: '/download/', label: 'Ir para a página de download' },
      },
      {
        q: 'Quanto custa?',
        a: 'O download é grátis, mas para liberar num computador é preciso um código de ativação (um código por dispositivo — peça na página de feedback). Sem assinatura e nada para renovar: você só paga o provedor do modelo por trás da sua própria API key, e nada no caminho com o Ollama local.',
      },
      {
        q: 'Posso usar o mesmo código num segundo computador?',
        a: 'Um código libera uma máquina. Se você for para um PC novo, escreva para a gente pela página de feedback e transferimos o código — você não precisa comprar outro para você mesmo.',
        link: { href: '/feedback/', label: 'Pedir a transferência' },
      },
      {
        q: 'Como passo um arquivo do celular para o PC?',
        a: 'Abra Configurações → Celular dentro do AiBOX (0.1.69 e mais recente) e ele mostra um QR code. Escaneie com a câmera do celular, abra cryptokey.im no navegador do celular e os dois se ligam pela sua própria rede Wi-Fi — o arquivo vai direto do celular para o PC e nunca é enviado para nós.',
      },
      {
        q: 'Deu algo errado — e agora?',
        a: 'Quando o AiBOX mostra um erro, pressione “enviar relato” naquela tela: você vê antes o que vai ser enviado, e os dados sensíveis já foram apagados. Você também pode exportar o arquivo de diagnóstico e mandá-lo por e-mail para nós. Uma pessoa lê essas mensagens.',
        link: { href: '/feedback/', label: 'Como relatar um problema' },
      },
    ],
  },

  apps: {
    title: 'Catálogo de apps',
    lede: 'Tudo o que o AiBOX pode instalar para você — dificuldade, plataformas e status num relance.',
    sourceLive: 'ao vivo · do registry',
    sourceFallback: 'provisório · registry indisponível',
    sourceNote: 'Os dados vêm do registry público no GitHub (aibox-registry) e são reconferidos todo dia.',
    empty: 'Nenhum app publicado ainda — o registry ainda está sendo preenchido.',
    viewGuide: 'Ver o guia',
    categories: {
      coding: 'Assistentes de código',
      chat: 'Clientes de chat',
      'local-llm': 'Modelos locais',
      'local-server': 'Servidor local',
      audio: 'Áudio',
      video: 'Vídeo',
      'image-tool': 'Ferramentas de imagem',
      notes: 'Notas de reunião',
      translate: 'Tradução',
      knowledge: 'Conhecimento e notas',
      media: 'Mídia e criação',
      agent: 'Agentes e gateways',
      devtool: 'Ferramentas de dev',
      automation: 'Automação',
      productivity: 'Produtividade',
      utility: 'Utilitários',
      other: 'Outros',
    },
    searchPlaceholder: 'Buscar apps — nome ou categoria…',
    noMatches: 'Nada corresponde — tente outra palavra, ou limpe a busca.',
    clear: 'Limpar',
    ctaH: 'Quer um instalado?',
    cta: 'Baixar o AiBOX',
  },

  landing: {
    hero: {
      eyebrow: 'Guia do app',
      cta: 'Baixar o AiBOX',
      jumpReq: 'Requisitos do sistema',
      jumpGuide: 'Guia de instalação',
      back: 'Voltar ao catálogo',
      iconNote: 'ícone vindo do registry',
    },
    requirements: {
      heading: 'Requisitos do sistema',
      nodeH: 'Versões do Node.js',
      bundledH: 'Sem runtime extra',
      bundled: 'Este app já vem com tudo o que precisa — nada de Node.js, Python ou outros runtimes para instalar.',
      rec: 'Recomendado',
      ok: 'Compatível',
      bad: 'Não compatível',
      nodeNote: 'A sua está faltando ou velha demais? O AiBOX instala um Node.js compatível ao lado e deixa a que você já tem intacta.',
      osH: 'Plataformas',
      dataH: 'Configuração e dados',
      configH: 'Arquivo de configuração',
      dataNote: 'Tudo fica na sua máquina — nada é enviado. Para desinstalar, apague estas pastas.',
      updatedH: 'Dados do registry atualizados em',
      placeholder: 'provisório · registry indisponível',
    },
    install: {
      heading: 'Instale em três passos',
      steps: [
        {
          t: 'Instale o AiBOX',
          d: 'Um arquivo portátil para Windows e macOS. Clique duas vezes e ele roda — sem instalador, sem direitos de administrador. No primeiro uso ele pede um código de ativação: um código libera uma máquina, e você pode pedir o seu pela página de feedback.',
          cta: 'Ir para o download',
        },
        {
          t: 'Escolha {name}',
          d: 'Abra o catálogo de apps do AiBOX, ache {name} e clique em Instalar. O AiBOX confere o que sua máquina já tem e instala só o que falta.',
          cta: '',
        },
        {
          t: 'Siga o assistente',
          d: 'O AiBOX confere o download. Se o assistente do desktop oferecer a configuração para o seu app, sistema e provedor, revise e confirme ali. Para configurar à mão, siga o guia e preencha as credenciais dentro do app. No fim, teste a conexão no próprio app.',
          cta: '',
        },
      ],
      done: 'Instalado até funcionar.',
      manual: 'Prefere fazer na mão? O guia escrito completo está logo abaixo.',
      manualCta: 'Ler o guia',
    },
    guide: {
      heading: 'Guia de instalação',
      lede: 'Os mesmos passos por escrito — siga no seu ritmo.',
      empty: 'O guia escrito deste app ainda está sendo preparado. Os três passos acima já deixam tudo rodando.',
    },
    providers: {
      heading: 'Configuração de modelo / API key',
      lede: 'Veja aqui os provedores disponíveis. Use o assistente do desktop quando ele oferecer a configuração para o seu caso, ou siga o guia do app para configurar localmente.',
      local: 'Modelo local — não precisa de API key.',
      oauth: 'Entre com a sua conta — nada de copiar chave.',
      apiKey: 'Você precisa de uma API key do provedor.',
      getKey: 'Obter uma chave',
      sharedWith: 'A mesma chave serve para outros {count} apps aqui.',
      writtenTo: 'Caminho de configuração vindo do catálogo',
      tokensHubsDesc: 'API compatível com OpenAI e Anthropic — uma chave para 49 modelos, créditos pagos por uso.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Assinatura do Claude',
        ollama: 'Ollama (local)',
        'openai-compatible': 'Qualquer endpoint compatível com OpenAI',
        'nous-portal': 'Nous Portal',
        custom: 'Endpoint personalizado',
      },
    },
    faq: {
      heading: 'Perguntas comuns',
      items: [
        {
          q: 'Em quais plataformas o {name} roda?',
          a: 'Roda em {platforms} — instale com o AiBOX em qualquer uma delas.',
        },
        {
          q: 'É difícil instalar o {name}?',
          a: 'Dificuldade {difficulty} de 5. O AiBOX faz o download e a configuração; a sua parte é clicar pelo assistente e colar uma chave se o app precisar.',
        },
        {
          q: 'Onde o {name} guarda meus dados?',
          a: 'Tudo fica na sua máquina: {dataPaths}. Para desinstalar, apague isso — nada é enviado para fora.',
        },
        {
          q: 'Algo não está funcionando?',
          a: 'Um passo desatualizado, um erro que você não entendeu, um erro de digitação — avise e a gente corrige esta página.',
          link: { href: '/feedback/', label: 'Relatar um problema' },
        },
      ],
    },
    changelog: {
      heading: 'Versão e atualizações',
      versionH: 'Versão atual',
      updatedH: 'Dados do registry atualizados em',
      upstreamH: 'Projetos upstream',
      dailyNote: 'Os números de versão são reconferidos pela nossa sonda a cada 6 horas — quando o upstream lança uma versão nova, esta página acompanha.',
      liveNew: 'versão mais nova · conferida agora',
      liveNote: 'Dados da página gerados em {stamp}; abrir a página reconfere a versão mais recente no seu navegador.',
      unknown: 'indisponível',
    },
    feedback: {
      heading: 'Dúvidas ou problemas?',
      body: 'Um passo errado, um erro confuso, um erro de digitação — use a página de comentários ou mande um e-mail e alguém vai olhar.',
      cta: 'Abrir a página de comentários',
    },
  },

  chrome: {
    skip: 'Pular para o conteúdo',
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
