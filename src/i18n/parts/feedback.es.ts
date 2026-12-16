// 内容页片段：feedback · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'feedback'> = {
  feedback: {
    title: 'Comentarios',
    lede: '¿Encontraste un fallo o algo no se instala? Elige el canal más rápido de abajo.',
    channels: [
      {
        h: 'Problemas del instalador',
        p:
          'Cierres inesperados, mensajes de error que no se entienden, una app que se niega a instalarse: usa el botón «Enviar el informe» con un clic en la pantalla de error (ves exactamente lo que se enviará y los datos sensibles ya van borrados), o escribe a hi@aibox.im contando qué estabas haciendo y qué viste.',
        cta: 'Escribir a hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Este sitio web',
        p: 'Enlaces caídos, instrucciones equivocadas, erratas: escribe a hi@aibox.im e indica de qué página se trata.',
        cta: 'Escribir a hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
      {
        h: 'Correo',
        p:
          'Cualquier otra cosa —dudas, colaboraciones, prensa— va a nuestra bandeja, y lo lee una persona.',
        cta: 'hi@aibox.im',
        href: 'mailto:hi@aibox.im',
      },
    ],
    diagH: 'Consejo: deja que AiBOX envíe el informe',
    diag:
      'Cuando AiBOX muestra un error, esa pantalla ahora tiene un botón «Enviar el informe»: ves el texto exacto antes de que nada salga de tu equipo, los datos sensibles ya van borrados y nunca se envía nada por su cuenta. Exportar el archivo de diagnóstico y adjuntarlo a mano sigue funcionando igual.',
  },
};
export default part;
