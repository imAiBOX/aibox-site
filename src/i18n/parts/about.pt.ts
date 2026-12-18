// 内容页片段：about · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'Sobre o AiBOX',
    lede: 'O AiBOX (caixa inteligente) instala ferramentas de IA para o computador para quem só quer que elas funcionem.',
    blocks: [
      {
        h: 'O que é',
        p: 'Um programa portátil e pequeno para Windows e macOS. Você escolhe um app no catálogo, o AiBOX verifica sua máquina, instala em ordem o que falta, preenche sua chave de API e então confirma que o app responde de verdade. Se algo atrapalhar, ele resolve — em linguagem simples, um passo por vez.',
      },
      {
        h: 'O que ele faz hoje',
        p: 'Instala mais de 40 apps de IA para desktop a partir de um catálogo cujos downloads e checksums são conferidos a cada versão. Um código de ativação por máquina — sem conta, sem assinatura, nada para renovar. Uma central de mensagens para avisos e recados do suporte. Transferência de arquivos do celular para o PC pela sua própria rede Wi-Fi. Relato de problemas com um clique. Canal de atualização próprio, para você nunca ficar preso numa versão antiga só porque uma fonte de download está lenta.',
      },
      {
        h: 'O que não é',
        p: 'O AiBOX não é uma loja, nem um serviço na nuvem, nem um app de conversa. É uma caixa de ferramentas: deixa suas ferramentas instaladas e funcionando e depois sai do caminho.',
      },
      {
        h: 'Independente',
        p: 'O AiBOX é um projeto comunitário independente e não tem vínculo com os apps oficiais do catálogo. Os nomes e as marcas pertencem aos seus donos. Nós só instalamos.',
      },
      {
        h: 'Código e verificação',
        p: 'O código-fonte do instalador do AiBOX não é mais público. O que continua público é o que você precisa para verificá-lo: os dados do catálogo de apps e o código deste site (aibox-registry, aibox-site), além do checksum SHA-256 de cada versão, mostrado na página de download e conferido automaticamente antes de o app instalar qualquer coisa.',
      },
    ],
    contactH: 'Contato',
    contact: 'Dúvidas, parcerias ou imprensa: hi@aibox.im. Para relatar um bug, o mais rápido é o relato com um clique no app; o e-mail chega na mesma caixa de entrada.',
    github: 'Organização no GitHub',
  },
};

export default part;
