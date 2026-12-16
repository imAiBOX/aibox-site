// 内容页片段：about · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'about'> = {
  about: {
    title: 'Sobre AiBOX',
    lede: 'AiBOX (nombre chino: 智能盒子) instala herramientas de IA de escritorio para quien solo quiere que funcionen.',
    blocks: [
      {
        h: 'Qué es',
        p: 'Un programa portátil y pequeño para Windows y macOS. Eliges una app del catálogo, AiBOX revisa tu equipo, instala en orden lo que falta, rellena tu clave API y luego comprueba que la app responde de verdad. Si algo estorba, lo despeja: con palabras claras, paso a paso.',
      },
      {
        h: 'Qué hace hoy',
        p: 'Instala más de 40 aplicaciones de IA de escritorio desde un catálogo cuyas descargas y sumas de comprobación se verifican en cada versión. Un código de activación por equipo — sin cuenta, sin suscripción y nada que renovar. Un centro de mensajes para avisos y notas de soporte. Envío de archivos del móvil al PC por tu propia wifi. Aviso de problemas con un clic. Y su propio canal de actualizaciones, para que nunca te quedes en una versión antigua porque una fuente de descarga va lenta.',
      },
      {
        h: 'Qué no es',
        p: 'AiBOX no es una tienda, ni un servicio en la nube, ni una aplicación de chat. Es una caja de herramientas: deja tus herramientas instaladas y funcionando, y luego se aparta.',
      },
      {
        h: 'Independiente',
        p: 'AiBOX es un proyecto comunitario independiente y no tiene relación con las apps oficiales del catálogo. Sus nombres y marcas pertenecen a sus dueños. Nosotros solo las instalamos.',
      },
      {
        h: 'Código y verificación',
        p: 'El código fuente del instalador de AiBOX ya no es público. Siguen siendo públicos los datos que necesitas para verificarlo: los datos del catálogo de aplicaciones y el código de este sitio (aibox-registry, aibox-site), además de la suma de comprobación SHA-256 de cada versión, visible en la página de descarga y comprobada automáticamente antes de que la aplicación instale nada.',
      },
    ],
    contactH: 'Contacto',
    contact: 'Preguntas, colaboraciones o prensa: hi@aibox.im. Para avisar de un error, lo más rápido es el botón «Enviar el informe» con un clic dentro de la app; el correo llega a la misma bandeja.',
    github: 'Organización de GitHub',
  },
};

export default part;
