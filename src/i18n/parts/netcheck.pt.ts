// 内容页片段：netcheck · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Verificação da rede',
    lede:
      'Download lento ou instalação que para com erro de rede? Dois minutos de checagem resolvem a maioria dos casos.',
    stepsH: 'De cima para baixo',
    steps: [
      {
        t: 'A internet está funcionando?',
        d:
          'Abra qualquer site no navegador. Se nada carrega, resolva isso primeiro — esta lista não ajuda com conexão caída.',
      },
      {
        t: 'Você consegue abrir os endereços de download?',
        d:
          'O AiBOX em si é servido pelo aibox.im; os pacotes dos apps vêm das fontes indicadas no catálogo, muitas no GitHub. Se aibox.im ou github.com não abrirem, os downloads não passam.',
      },
      {
        t: 'Tente outra rede',
        d:
          'Fique um minuto no ponto de acesso do celular. Se funcionar ali, o problema é a sua rede de sempre (ou as configurações de proxy/VPN dela).',
      },
      {
        t: 'Deixe o AiBOX trocar de fonte',
        d:
          'O AiBOX tenta vários servidores de download em sequência e avisa quando troca. Se uma fonte falha, ele passa sozinho para a próxima — só deixe terminar.',
      },
      {
        t: 'Ainda travado? Exporte o diagnóstico',
        d:
          'O AiBOX pode gravar um relatório sem dados sensíveis do que a sua máquina viu. Envie-o com o relato com um clique do app ou mande para hi@aibox.im — olharemos os números reais em vez de adivinhar.',
      },
    ],
    faqLinkH: 'Mais perguntas',
    faqLink: 'As perguntas frequentes falam de chaves, desinstalação e SmartScreen.',
    faqCta: 'Abrir as perguntas frequentes',
    feedbackCta: 'Informar um problema',
    back: 'Voltar ao início',
  },
};
export default part;
