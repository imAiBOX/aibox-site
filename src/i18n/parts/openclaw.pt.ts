// 内容页片段：openclaw · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'Guia do aplicativo',
      lede: 'O OpenClaw liga os modelos grandes aos seus chats: Telegram, WhatsApp e outros. O AiBOX instala e preenche a sua chave.',
      cta: 'Baixar o AiBOX',
      jumpReq: 'Requisitos do sistema',
      jumpConfig: 'Configurar a chave',
      back: 'Voltar ao catálogo',
      alt: 'Marca de lagosta do OpenClaw',
    },
    requirements: {
      heading: 'Requisitos do sistema',
      nodeH: 'Node.js (o motor em que o OpenClaw roda)',
      rec: 'Recomendado',
      ok: 'Compatível',
      bad: 'Não compatível com o OpenClaw',
      nodeNote: 'Seu Node está velho demais? O AiBOX instala ao lado uma versão recente compatível e não mexe no Node que você já tem.',
      osH: 'Sistemas',
      placeholder: 'em preparação · catálogo indisponível',
    },
    install: {
      heading: 'Instalar em três passos',
      steps: [
        {
          t: 'Instalar o AiBOX',
          d: 'Um único arquivo portátil para Windows e macOS. Dê dois cliques e ele roda: sem instalador e sem direitos de administrador.',
          cta: 'Ir para o download',
        },
        { t: 'Escolher o OpenClaw', d: 'O AiBOX vê o que seu computador já tem e instala o que falta — na ordem certa, sozinho.', cta: '' },
        { t: 'Seguir o assistente', d: 'Ele preenche a sua chave API, escreve o arquivo de configuração e envia uma mensagem de teste de verdade. Você só clica.', cta: '' },
      ],
      done: 'Instalado é quando funciona.',
    },
    config: {
      heading: 'Configurar a chave API — {count} caminhos',
      lede: 'Uma chave API (uma senha longa que mostra que o pedido é mesmo seu) é o que deixa o OpenClaw conversar com um provedor de modelos. Escolha o caminho que combina com você.',
      autoNote: 'Se você instalar pelo AiBOX, este passo acontece sozinho. Esta página é para quem prefere fazer na mão.',
      safetyH: 'Três regras para a sua chave',
      safety: [
        'Não envie para ninguém — nenhum suporte precisa da sua chave.',
        'Cubra a chave nas capturas de tela e nos chats.',
        'Se ela vazar, revogue no painel do provedor e crie outra.',
      ],
      writeH: 'Onde a chave é gravada',
      writeNote: 'No arquivo de configuração do próprio OpenClaw, dentro da sua pasta de usuário. O AiBOX faz uma cópia antes de gravar e mantém os seus outros ajustes.',
      getKeyH: 'Como conseguir uma chave',
      sharedWith: 'A mesma chave serve para outros {count} aplicativos daqui.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Recomendado',
          rebate: 'Aviso de afiliação: se você se cadastrar pelo nosso link, podemos receber uma comissão — isso nunca muda o que você paga.',
          why: 'Uma chave para todos os modelos, e aceita cartão em yuan. A escolha padrão para quem está começando.',
          steps: ['Abra openrouter.ai/keys e entre na conta.', 'Coloque um saldo pequeno — cartões em yuan são aceitos.', 'Clique em “Create Key” e copie o texto que aparecer.'],
          keyHint: 'Começa com sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'A API oficial do Claude — o caminho direto com quem faz.',
          steps: ['Abra console.anthropic.com e cadastre-se ou entre na conta.', 'Adicione crédito em Configurações → Billing.', 'Abra Configurações → Keys e clique em “Create Key”.'],
          keyHint: 'Começa com sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'A API oficial da OpenAI para os modelos GPT.',
          steps: ['Abra platform.openai.com e cadastre-se ou entre na conta.', 'Adicione crédito — é preciso um cartão de pagamento.', 'Abra API keys e clique em “Create new secret key”.'],
          keyHint: 'Começa com sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Basta uma conta do Google, e há uma cota gratuita para testar.',
          steps: ['Abra aistudio.google.com e entre com a sua conta do Google.', 'Clique em “Create API key”.', 'Copie o texto que aparecer.'],
          keyHint: 'Começa com AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Assinatura do Claude',
          tag: '',
          rebate: '',
          why: 'Já paga pelo Claude? Use a sua assinatura — não há chave para copiar, você só entra na conta.',
          steps: ['Escolha a opção de login do Claude no assistente.', 'Entre com a sua conta do Claude e autorize o acesso.', 'Pronto — a cota da sua assinatura é usada, sem comprar nada a mais.'],
          keyHint: 'Sem chave — você entra na conta',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Ollama local',
          tag: '',
          rebate: '',
          why: 'Roda sem internet e de graça no seu próprio computador. Precisa de 8 GB de memória ou mais, e baixar o modelo leva um tempo.',
          steps: ['Instale o Ollama em ollama.com/download.', 'Baixe um modelo pequeno (o assistente sugere um).', 'Aponte o OpenClaw para o endereço local http://127.0.0.1:11434.'],
          keyHint: 'Não precisa de chave',
          note: 'O AiBOX ainda não tem suporte a este caminho — por enquanto, configure na mão.',
        },
      ],
      tokensHubsPath: {
        tag: 'Recomendado',
        why: 'Uma chave para 49 modelos — Claude, GPT, Gemini e outros. É um serviço de repasse compatível com OpenAI e Anthropic, por crédito, recarregado com USDT, WeChat ou Alipay.',
        steps: [
          'Cadastre-se ou entre em tokenshubs.com/login.',
          'Recarregue na página Recharge — aceitamos USDT (TRC20), WeChat e Alipay.',
          'Abra a página API keys, clique em “New key” e copie o texto que começa com sk-TH-.',
        ],
        keyHint: 'Começa com sk-TH-…',
      },
    },
    faq: {
      heading: 'Perguntas frequentes',
      items: [
        {
          q: 'Preciso digitar comandos?',
          a: 'Não. O AiBOX é só botões e cliques: escolha o OpenClaw, siga as telas e cole a sua chave quando pedirem. Você nunca abre um terminal.',
        },
        {
          q: 'O OpenClaw é grátis?',
          a: 'O OpenClaw em si é grátis e de código aberto — você também pode instalá-lo por conta própria. Instalar pelo AiBOX exige um código de ativação do AiBOX, porque é o código que libera o instalador.',
        },
        {
          q: 'Onde fica guardada a minha chave API?',
          a: 'No arquivo de configuração do próprio OpenClaw, no seu computador (~/.config/openclaw/openclaw.json5). Ela nunca passa por nós — não temos nenhum servidor que possa vê-la.',
        },
        {
          q: 'Meu Node.js é antigo — o AiBOX vai mudar o meu sistema?',
          a: 'O AiBOX instala uma versão recente compatível ao lado da sua. O Node que você já tem fica como está.',
        },
        {
          q: 'Funciona no macOS?',
          a: 'O OpenClaw roda no Windows e no macOS, e o AiBOX também. Escolha o seu sistema na página de download — o arquivo para macOS precisa de macOS 12 ou mais recente.',
          link: { href: '/download/', label: 'Ir para a página de download' },
        },
        {
          q: 'O Windows diz “editor desconhecido” — é ruim?',
          a: 'É o SmartScreen fazendo o trabalho dele com aplicativos sem assinatura: o Windows simplesmente nunca viu este arquivo. Quatro cliques e você segue.',
          link: { href: '/guides/smartscreen/', label: 'Abrir o guia do SmartScreen' },
        },
      ],
    },
    changelog: {
      heading: 'Versões e atualizações',
      versionH: 'Versão atual',
      updatedH: 'Dados do catálogo atualizados',
      upstreamH: 'Projetos originais',
      dailyNote: 'A versão e as somas de verificação são conferidas sozinhas a cada 6 horas — quando o projeto original lança algo novo, esta página acompanha.',
      releases: 'Lançamentos originais',
      unknown: 'indisponível',
    },
    feedback: {
      heading: 'Algo deu errado?',
      body: 'Um passo quebrado, uma mensagem de erro, um erro de digitação — use a página de comentários ou mande um e-mail, e uma pessoa lê.',
      cta: 'Abrir a página de comentários',
    },
  },
};
export default part;
