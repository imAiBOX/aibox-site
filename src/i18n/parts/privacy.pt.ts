// 内容页片段：privacy · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Privacidade',
    lede: 'Resumindo: contadores anônimos de visitas, downloads e instalações, mais um registro de uso anônimo que você pode desligar. Sem cookies, sem dados que identifiquem você, e nunca mexemos nos seus arquivos.',
    blocks: [
      {
        h: 'Este site',
        p: 'As páginas são servidas pela Cloudflare. Não usamos cookies de rastreamento nem identificadores fixos de visitante. Os contadores de visitas e de cliques no botão de download são anônimos (veja abaixo). Os botões de download abrem o GitHub, que entrega esses arquivos conforme a própria política de privacidade; a cópia opcional «hospedada aqui» da página de download é servida pela Cloudflare Pages direto de aibox.im, então nenhum dos dois caminhos passa por um redirecionamento que possa registrar você. A Cloudflare pode tratar registros padrão de requisições para sua operação e segurança.',
      },
      {
        h: 'Contadores anônimos (visitas, downloads, instalações)',
        p: 'As páginas de cada app mostram contadores de visitas e downloads, e o app AiBOX para computador avisa de uma instalação quando ela dá certo. A contagem é anônima: cada evento guarda apenas o id do app e o tipo de evento («visita», «download» ou «instalação») — sem endereço IP, sem navegador, sem cookies, sem horário, sem identificadores de aparelho ou de pessoa. Os eventos são agrupados em totais inteiros por app na memória e gravados no máximo uma vez a cada 100 eventos ou a cada 5 minutos (com um limite diário de gravações); guardamos só os totais, nunca os eventos individuais, e só enquanto os contadores aparecem. Os avisos e a publicidade do ecrã inicial usam o mesmo tipo de contagem: guardamos apenas quantas vezes cada conteúdo foi mostrado e clicado — nunca quem o viu.',
      },
      {
        h: 'Registro de uso anônimo',
        p: 'O app AiBOX para computador envia um breve registro de uso anônimo. O que coletamos: versão do app, sistema operacional e versão, tipo de processador, modelo do aparelho, nome do processador e da placa de vídeo, versão do driver de vídeo, número de núcleos, tamanho da memória e do disco, espaço livre, resolução da tela, idioma da interface, os apps que o AiBOX instalou, o tipo de evento (instalação, início, sinal diário, desinstalação) e um identificador de instalação aleatório criado na sua máquina. O que nunca coletamos: números de série, nome do computador ou do host, nome de usuário ou de conta, nomes ou conteúdo de arquivos, capturas de tela, teclas digitadas, impressões digitais do navegador e endereços IP — um endereço IP nunca é gravado. Uma única informação de região fica guardada: o país onde seu aparelho está, ou seja, o código de país de duas letras que a Cloudflare nos entrega no momento do pedido — só esse código e uma contagem, sem endereço IP e sem localização em nível de cidade ou rua. Os registros se ligam apenas a esse identificador aleatório, que você pode recriar nas Configurações; ao recriar, o vínculo com tudo o que foi enviado antes é cortado na hora.',
      },
      {
        h: 'Desligar o registro',
        p: 'Configurações → Privacidade → Estatísticas de uso anônimas. Desligar para o envio na hora: o app continua funcionando exatamente igual e nada fica guardado para enviar depois. Os totais que já chegaram são apenas números, não podem ser ligados a uma pessoa e por isso ficam no conjunto.',
      },
      {
        h: 'Sua chave de API',
        a: '',
        p: 'Sua chave é gravada apenas no arquivo de configuração do app de destino, no seu próprio computador. Ela nunca chega até nós: não temos nenhum serviço que pudesse recebê-la, e não a queremos.',
      },
      {
        h: 'A página de download',
        p: 'A versão e a soma de verificação mostradas na página de download são buscadas de forma anônima na API pública do GitHub, com cache local de 5 minutos. O GitHub vê uma requisição normal de API pública; nós não vemos nada.',
      },
      {
        h: 'Registros e diagnóstico',
        p: 'Os registros do app ficam na sua máquina. Quando você exporta um diagnóstico, é você quem decide enviar esse arquivo; os segredos são removidos antes de gravá-lo.',
      },
      {
        h: 'Limites honestos',
        p: 'A Cloudflare mantém registros padrão de servidor (endereço IP, página pedida) para sua operação e segurança. Não os usamos para montar perfis nem os compartilhamos com anunciantes. Se isso mudar algum dia, esta página dirá antes.',
      },
    ],
    contactH: 'Dúvidas sobre esta página',
    contact: 'Escreva para hi@aibox.im — respondemos em linguagem simples.',
  },
};

export default part;
