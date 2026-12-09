// 内容页片段：docs · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'docs'> = {
  docs: {
    title: 'Cómo usar AiBOX',
    description:
      'Elige una app, deja que AiBOX la descargue y la verifique, y empieza a usarla. Aquí tienes guías de cada app.',
    stepsTitle: 'Tres pasos',
    step1: 'Abre AiBOX y elige en la lista la app que quieras.',
    step2: 'Haz clic en Empezar la instalación. AiBOX descarga el archivo y comprueba que sea exactamente el que debe ser.',
    step3: 'Abre la app instalada y sigue su propia guía de configuración.',
    appsTitle: 'Guías de las apps',
    appsDesc: 'Cada app tiene su página con un tutorial paso a paso.',
    guidesTitle: 'Preguntas frecuentes',
    guideGatekeeper: 'macOS dice «no se puede abrir»: qué hacer',
    guideSmartscreen: 'Windows dice «editor desconocido»: qué hacer',
    guideNetwork: 'Las descargas van lentas o fallan: revisa tu conexión',
    downloadCta: 'Descargar AiBOX',
    catalogCta: 'Ver todas las apps',
    feedbackCta: 'Avisar de un problema',
  },
};

export default part;
