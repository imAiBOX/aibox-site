// 内容页片段：gatekeeper · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'O macOS diz que não consegue verificar o app',
    lede:
      'Na primeira vez que você abre o AiBOX num Mac, o macOS bloqueia. Não é aviso de vírus. Quatro passos e pronto.',
    intro: 'Quando isso aparece?',
    introBody:
      'Só na primeira vez que você abre o app que baixou. O macOS ainda não conhece esse desenvolvedor, então pede que você confira mais uma vez.',
    stepsH: 'Quatro passos',
    steps: [
      {
        t: 'Clique com o botão direito no app, em Aplicativos',
        d:
          'Abra o Finder → Aplicativos, encontre o AiBOX e clique com a tecla Control pressionada (ou clique com dois dedos) e escolha «Abrir». Um duplo clique comum não abre.',
      },
      {
        t: 'Clique em «Abrir» na janela',
        d:
          'A mensagem diz que o macOS não consegue verificar o desenvolvedor. O botão «Abrir» está ali: só aparece quando você clica com o botão direito.',
      },
      {
        t: 'Ainda bloqueado? Libere uma vez',
        d:
          'Ajustes do Sistema → «Privacidade e Segurança» → role até o fim → «Abrir mesmo assim», e confirme a mesma janela mais uma vez.',
      },
      { t: 'Pronto', d: 'O AiBOX abre. O macOS não pergunta de novo para este app.' },
    ],
    shaH: 'Como saber se o arquivo é legítimo',
    shaBody:
      'Todo arquivo publicado tem um checksum SHA-256, mostrado na página de download e na página de GitHub Releases. Compare com o arquivo que você baixou: se forem diferentes, não execute.',
    shaCta: 'Abrir a página de download',
    noteH: 'Por que isso acontece?',
    noteBody:
      'A versão para macOS é assinada ad-hoc: dá para rodar, mas não com um Apple Developer ID. A notarização da Apple custa 99 dólares por ano e ainda não pagamos, então o macOS não consegue verificar quem fez o app. Podemos notarizar mais adiante, e aí esta janela desaparece. Até lá, o checksum acima é a sua prova.',
    safetyH: 'Uma regra, sempre',
    safetyBody:
      'Nunca envie sua chave de API para ninguém. O AiBOX só pede a chave para gravá-la no arquivo de configuração do app, no seu próprio computador.',
    back: 'Voltar ao início',
  },
};
export default part;
