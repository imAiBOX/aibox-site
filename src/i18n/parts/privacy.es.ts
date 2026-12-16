// 内容页片段：privacy · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Privacidad',
    lede: 'Sin cuenta, sin cookies de rastreo, sin perfil tuyo — y tus claves API nunca salen de tu ordenador.',
    blocks: [
      {
        h: 'Este sitio web',
        p: 'Las páginas las sirve Cloudflare. No ponemos cookies de rastreo ni identificadores persistentes de visitante. Los botones de descarga llevan directo a GitHub, que entrega esos archivos según su propia política de privacidad; la copia opcional «alojada aquí» de la página de descarga la sirve Cloudflare Pages directamente desde aibox.im — ninguna de las dos rutas pasa por una redirección que pueda registrarte. Cloudflare puede tratar registros estándar de peticiones para su operación y seguridad.',
      },
      {
        h: 'Tu clave API',
        a: '',
        p: 'Tu clave solo se escribe en el archivo de configuración de la app de destino, en tu propio ordenador. Nunca llega hasta nosotros — no tenemos ningún servicio que pudiera recibirla, y no la queremos.',
      },
      {
        h: 'La página de descarga',
        p: 'La versión y la suma de comprobación que se ven en la página de descarga las pide un pequeño servicio intermediario nuestro a la API pública de GitHub; las guarda unos minutos en caché y no anota quién las ha pedido. GitHub ve una petición pública normal y nosotros tampoco llevamos ningún registro de visitantes.',
      },
      {
        h: 'Registros y diagnóstico',
        p: 'Los registros de la aplicación se quedan en tu máquina. Cuando AiBOX muestra un error, el botón «Enviar el informe» envía un informe que has elegido enviar tú mismo; exportar un diagnóstico funciona igual — los datos sensibles se borran antes de escribir o enviar nada. Nada sale por su cuenta.',
      },
      {
        h: 'Límites honestos',
        p: 'Cloudflare guarda registros estándar de servidor (dirección IP, página solicitada) para su propia operación y seguridad. No los usamos para crear perfiles ni los compartimos con anunciantes. Si eso cambiara, esta página lo diría primero.',
      },
    ],
    contactH: 'Dudas sobre esta página',
    contact: 'Escribe a hi@aibox.im — respondemos en lenguaje llano.',
  },
};

export default part;
