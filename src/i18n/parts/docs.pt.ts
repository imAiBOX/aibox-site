// 内容页片段：docs · Português（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'Como usar o AiBOX',
    description:
      'Ative uma vez, escolha um app, deixe o AiBOX baixar e conferir, e comece a usar. Os guias de cada app estão aqui.',
    stepsTitle: 'Quatro passos',
    step1:
      'Abra o AiBOX e cole o seu código de ativação. Um código libera uma máquina — peça o seu pela página de feedback.',
    step2: 'Escolha no catálogo o app que você quer.',
    step3:
      'Clique em Iniciar a instalação. O AiBOX baixa o arquivo, confere se é exatamente o que deveria ser e instala na ordem certa o que falta.',
    step4:
      'Abra o app instalado e siga o próprio guia de configuração — a chave já está gravada onde precisa estar.',
    appsTitle: 'Guias dos apps',
    appsDesc: 'Cada app tem sua página com um passo a passo.',
    guidesTitle: 'Perguntas frequentes',
    guideGatekeeper: 'O macOS diz «não é possível abrir» — o que fazer',
    guideSmartscreen: 'O Windows diz «editor desconhecido» — o que fazer',
    guideNetwork: 'Downloads lentos ou com falha — confira sua conexão',
    downloadCta: 'Baixar o AiBOX',
    catalogCta: 'Ver todos os apps',
    feedbackCta: 'Reportar um problema',
  },
};

export default part;
