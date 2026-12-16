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
          'Fechou sozinho, mensagem de erro incompreensível, um app que não instala de jeito nenhum: use o relato com um clique na tela de erro (você vê exatamente o que será enviado, e os dados sensíveis já foram apagados) ou escreva para hi@aibox.im contando o que você estava fazendo e o que viu.',
        cta: 'Escrever para hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Este site',
        p: 'Links quebrados, instruções erradas, erros de digitação: escreva para hi@aibox.im e diga qual é a página.',
        cta: 'Escrever para hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'E-mail',
        p:
          'Qualquer outra coisa — dúvidas, parcerias, imprensa — vai para a nossa caixa de entrada, e uma pessoa lê.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Dica: deixe o AiBOX enviar por você',
    diag:
      'Quando o AiBOX mostra um erro, aquela tela agora tem um botão “enviar relato”. Você vê o texto exato antes de qualquer coisa sair da sua máquina, os dados sensíveis já foram apagados e nada é enviado sozinho. Exportar o arquivo de diagnóstico e anexar à mão continua funcionando.',
  },
};
export default part;
