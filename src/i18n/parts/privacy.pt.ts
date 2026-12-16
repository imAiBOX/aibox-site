// 内容页片段：privacy · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Privacidade',
    lede: 'Sem conta, sem cookies de rastreamento, sem perfil seu — e suas chaves de API nunca saem do seu computador.',
    blocks: [
      {
        h: 'Este site',
        p: 'As páginas são servidas pela Cloudflare. Não definimos cookies de rastreamento nem identificadores persistentes de visitante. Os botões de download levam direto ao GitHub, que entrega esses arquivos conforme a própria política de privacidade; a cópia opcional "hospedada aqui" da página de download é servida pela Cloudflare Pages direto do aibox.im — nenhum dos dois caminhos passa por um redirecionamento que possa registrar você. A Cloudflare pode tratar registros padrão de requisições para operação e segurança.',
      },
      {
        h: 'Sua chave de API',
        a: '',
        p: 'Sua chave é gravada apenas no arquivo de configuração do app de destino, no seu próprio computador. Ela nunca chega até nós — não temos nenhum serviço capaz de recebê-la, e não a queremos.',
      },
      {
        h: 'A página de download',
        p: 'A versão e o checksum que aparecem na página de download são buscados na API pública do GitHub por meio de um pequeno intermediário nosso, que guarda esses dados em cache por alguns minutos e não registra quem perguntou. O GitHub vê uma requisição pública comum; nós também não guardamos registro de visitante.',
      },
      {
        h: 'Registros e diagnóstico',
        p: 'Os registros do aplicativo ficam na sua máquina. Quando o AiBOX mostra um erro, o botão “enviar relato” envia um relato que você mesmo escolheu enviar; exportar um diagnóstico funciona do mesmo jeito — informações sensíveis são apagadas antes de qualquer coisa ser gravada ou enviada. Nada sai sozinho.',
      },
      {
        h: 'Limites honestos',
        p: 'A Cloudflare mantém registros padrão de servidor (endereço IP, página solicitada) para a própria operação e segurança. Não os usamos para montar perfis nem os repassamos a anunciantes. Se isso mudar, esta página dirá primeiro.',
      },
    ],
    contactH: 'Dúvidas sobre esta página',
    contact: 'Escreva para hi@aibox.im — respondemos em linguagem simples.',
  },
};

export default part;
