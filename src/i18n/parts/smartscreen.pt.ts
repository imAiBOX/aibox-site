// 内容页片段：smartscreen · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Aviso do SmartScreen do Windows: o que fazer',
    lede:
      'Ele aparece na primeira vez que você abre qualquer arquivo baixado. Não é um aviso de vírus sobre o AiBOX. Quatro cliques e pronto.',
    intro: 'Quando ele aparece?',
    introBody:
      'Só na primeira vez que você abre um arquivo baixado da internet. O Windows ainda não viu esse arquivo, então pede que você confira mais uma vez.',
    stepsH: 'Quatro passos',
    steps: [
      {
        t: 'Clique em «Mais informações»',
        d: 'A tela azul «O Windows protegeu o seu PC» esconde os botões. «Mais informações» mostra todos.',
      },
      {
        t: 'Clique em «Executar mesmo assim»',
        d: 'Fica na parte de baixo da janela, ao lado de «Não executar». Queremos «Executar mesmo assim».',
      },
      { t: 'Confirme se for pedido', d: 'Pode aparecer uma janela do Controle de Conta de Usuário. Escolha «Sim».' },
      { t: 'Pronto', d: 'O AiBOX abre. Esta janela não volta a aparecer para esse arquivo.' },
    ],
    shaH: 'Como saber se o arquivo é legítimo',
    shaBody:
      'Todo arquivo publicado tem um checksum SHA-256, mostrado na página de download e na página de GitHub Releases. Compare com o arquivo que você baixou: se forem diferentes, não execute. O AiBOX também verifica cada download sozinho antes de instalar.',
    shaCta: 'Abrir a página de download',
    noteH: 'Por que isso aparece?',
    noteBody:
      'Por enquanto o AiBOX é um app portátil sem assinatura: certificado de assinatura de código custa dinheiro, e preferimos gastar na ferramenta em si. Quando bastante gente usar, compramos um certificado e esta janela desaparece. Até lá, o checksum acima é a sua prova.',
    safetyH: 'Uma regra, sempre',
    safetyBody:
      'Nunca envie sua chave de API para ninguém. O AiBOX só pede a chave para gravá-la no arquivo de configuração do app, no seu próprio computador.',
    back: 'Voltar ao início',
  },
};
export default part;
