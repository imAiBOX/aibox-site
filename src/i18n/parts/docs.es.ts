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
      'Actívalo una vez, elige una app, deja que AiBOX la descargue y la verifique, y empieza a usarla. Aquí tienes guías de cada app.',
    stepsTitle: 'Cuatro pasos',
    step1: 'Abre AiBOX y pega tu código de activación. Un código desbloquea un equipo; puedes pedirlo en la página de comentarios.',
    step2: 'Elige en el catálogo la app que quieras.',
    step3: 'Haz clic en Empezar la instalación. AiBOX descarga el archivo, comprueba que sea exactamente el que debe ser e instala en el orden correcto lo que falta.',
    step4: 'Abre la app instalada y sigue su propia guía de configuración: la clave ya está escrita donde tiene que estar.',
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
