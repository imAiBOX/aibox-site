// 内容页片段：netcheck · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'netcheck'> = {
  netcheck: {
    title: 'Autocomprobación de red',
    lede:
      '¿La descarga va lenta o la instalación se detiene con un error de red? Dos minutos de comprobación resuelven casi todo.',
    stepsH: 'De arriba abajo',
    steps: [
      {
        t: '¿Funciona internet?',
        d:
          'Abre cualquier sitio web en el navegador. Si no carga nada, arregla eso primero: esta lista no sirve para una conexión caída.',
      },
      {
        t: '¿Puedes abrir las direcciones de descarga?',
        d:
          'AiBOX se sirve desde aibox.im; los paquetes de las aplicaciones vienen de las fuentes que indica el catálogo, muchas en GitHub. Si aibox.im o github.com no abren, las descargas no pueden pasar.',
      },
      {
        t: 'Prueba otra red',
        d:
          'Pasa un minuto con los datos de tu móvil. Si así funciona, el problema es tu red habitual (o sus ajustes de proxy/VPN).',
      },
      {
        t: 'Deja que AiBOX cambie de fuente',
        d:
          'AiBOX prueba varios servidores de descarga en orden y te avisa cuando cambia. Si uno falla, pasa solo al siguiente: déjalo terminar.',
      },
      {
        t: '¿Sigue atascado? Exporta el diagnóstico',
        d:
          'AiBOX puede escribir un informe sin datos sensibles de lo que vio tu equipo. Envíalo con el botón «Enviar el informe» de la app o mándalo a hi@aibox.im: miraremos los números reales en vez de adivinar.',
      },
    ],
    faqLinkH: 'Más preguntas',
    faqLink: 'Las preguntas frecuentes tratan de claves, desinstalación y SmartScreen.',
    faqCta: 'Abrir las preguntas frecuentes',
    feedbackCta: 'Informar de un problema',
    back: 'Volver al inicio',
  },
};
export default part;
