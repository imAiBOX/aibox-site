// 内容页片段：feedback · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Comentários',
    lede: 'Encontrou um problema ou algo não instala? Escolha o canal mais rápido abaixo.',
    channels: [
      {
        h: 'Problemas no instalador',
        p:
          'Fechou sozinho, mensagem de erro incompreensível, um app que não instala de jeito nenhum: abra uma issue no repositório aibox-app. Conte o que você estava fazendo e o que viu — o texto exato do erro ajuda muito.',
        cta: 'Abrir issues do aibox-app',
        href: 'https://github.com/imAiBOX/aibox-app/issues',
      },
      {
        h: 'Este site',
        p: 'Links quebrados, instruções erradas, erros de digitação: isso fica com o repositório aibox-site.',
        cta: 'Abrir issues do aibox-site',
        href: 'https://github.com/imAiBOX/aibox-site/issues',
      },
      {
        h: 'E-mail',
        p:
          'O que não cabe em uma issue — dúvidas, parcerias, imprensa — vai para a nossa caixa de entrada, e uma pessoa lê.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Dica: anexe o diagnóstico',
    diag:
      'Se o AiBOX oferecer exportar um diagnóstico, aceite — o arquivo sai sem dados sensíveis e mostra o que a sua máquina viu. Anexe na sua issue.',
  },
};
export default part;
