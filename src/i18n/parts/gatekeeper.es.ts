// 内容页片段：gatekeeper · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'gatekeeper'> = {
  gatekeeper: {
    title: 'macOS dice que no puede verificar la app',
    lede:
      'La primera vez que abres AiBOX en un Mac, macOS lo bloquea. No es un aviso de virus. Cuatro pasos y estás dentro.',
    intro: '¿Cuándo aparece?',
    introBody:
      'Solo la primera vez que abres la app que descargaste. macOS no ha visto antes a este desarrollador, así que te pide que lo compruebes otra vez.',
    stepsH: 'Cuatro pasos',
    steps: [
      {
        t: 'Haz clic derecho en la app, dentro de Aplicaciones',
        d:
          'Abre Finder → Aplicaciones, busca AiBOX y haz clic con la tecla Control pulsada (o con dos dedos) y elige «Abrir». Un doble clic normal no la abre.',
      },
      {
        t: 'Haz clic en «Abrir» en el cuadro',
        d:
          'El mensaje dice que macOS no puede verificar al desarrollador. El botón «Abrir» está ahí: solo sale cuando haces clic derecho.',
      },
      {
        t: '¿Sigue bloqueada? Permítela una vez',
        d:
          'Ajustes del Sistema → «Privacidad y seguridad» → baja hasta el final → «Abrir de todos modos», y confirma otra vez el mismo cuadro.',
      },
      { t: 'Ya está', d: 'AiBOX se abre. macOS no volverá a preguntarte por esta app.' },
    ],
    shaH: 'Cómo comprobar que el archivo es auténtico',
    shaBody:
      'Cada archivo publicado tiene una suma de comprobación SHA-256, que aparece en la página de descarga y en la página de GitHub Releases. Compárala con el archivo que descargaste: si no coinciden, no lo ejecutes.',
    shaCta: 'Abrir la página de descarga',
    noteH: '¿Por qué pasa esto?',
    noteBody:
      'La versión para macOS está firmada ad-hoc: basta para ejecutarse, pero no con un Apple Developer ID. La notarización de Apple cuesta 99 $ al año y todavía no la hemos pagado, así que macOS no puede comprobar quién la hizo. Puede que la notaricemos más adelante, y entonces este cuadro desaparecerá. Mientras tanto, la suma de comprobación de arriba es tu prueba.',
    safetyH: 'Una regla, siempre',
    safetyBody:
      'Nunca envíes tu clave API a nadie. AiBOX solo la pide para escribirla en el archivo de configuración de la app, en tu propio ordenador.',
    back: 'Volver al inicio',
  },
};
export default part;
