// 内容页片段：smartscreen · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'smartscreen'> = {
  smartscreen: {
    title: 'Aviso de SmartScreen de Windows: qué hacer',
    lede:
      'Sale la primera vez que abres cualquier archivo descargado. No es un aviso de virus sobre AiBOX. Con cuatro clics estás dentro.',
    intro: '¿Cuándo aparece?',
    introBody:
      'Solo la primera vez que abres un archivo descargado de internet. Windows no ha visto antes este archivo, así que te pide que lo compruebes otra vez.',
    stepsH: 'Cuatro pasos',
    steps: [
      {
        t: 'Haz clic en «Más información»',
        d: 'La pantalla azul «Windows protegió tu PC» esconde los botones. «Más información» los muestra.',
      },
      {
        t: 'Haz clic en «Ejecutar de todas formas»',
        d: 'Está abajo del cuadro, junto a «No ejecutar». Queremos «Ejecutar de todas formas».',
      },
      { t: 'Confirma si te lo pide', d: 'Puede aparecer un cuadro de Control de cuentas de usuario. Elige «Sí».' },
      { t: 'Ya está', d: 'AiBOX se abre. Este cuadro no volverá a salir para este archivo.' },
    ],
    shaH: 'Cómo comprobar que el archivo es auténtico',
    shaBody:
      'Cada archivo publicado tiene una suma de comprobación SHA-256, que aparece en la página de descarga y en la página de GitHub Releases. Compárala con tu archivo descargado: si no coinciden, no lo ejecutes. AiBOX también comprueba cada descarga automáticamente antes de instalar.',
    shaCta: 'Abrir la página de descarga',
    noteH: '¿Por qué aparece esto?',
    noteBody:
      'AiBOX es por ahora una app portable sin firma: un certificado de firma de código cuesta dinero, y preferimos gastarlo en la propia herramienta. Cuando lo use bastante gente, compraremos un certificado y este cuadro desaparecerá. Mientras tanto, la suma de comprobación de arriba es tu prueba.',
    safetyH: 'Una regla, siempre',
    safetyBody:
      'Nunca envíes tu clave API a nadie. AiBOX solo la pide para escribirla en el archivo de configuración de la app, en tu propio ordenador.',
    back: 'Volver al inicio',
  },
};
export default part;
