// 内容页片段：privacy · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'privacy'> = {
  privacy: {
    title: 'Privacidad',
    lede: 'En resumen: contadores anónimos de visitas, descargas e instalaciones, más un registro de uso anónimo que puedes desactivar. Sin cookies, sin datos que te identifiquen y sin tocar nunca tus archivos.',
    blocks: [
      {
        h: 'Este sitio web',
        p: 'Las páginas las sirve Cloudflare. No ponemos cookies de seguimiento ni identificadores persistentes de visitante. Los contadores de visitas y de clics en el botón de descarga son anónimos (ver abajo). Los botones de descarga abren GitHub, que sirve esos archivos según su propia política de privacidad; la copia opcional «alojada aquí» de la página de descarga la sirve Cloudflare Pages directamente desde aibox.im, así que ninguno de los dos caminos pasa por una redirección que pueda registrarte. Cloudflare puede tratar registros de peticiones estándar para su funcionamiento y su seguridad.',
      },
      {
        h: 'Contadores anónimos (visitas, descargas, instalaciones)',
        p: 'Las páginas de cada app muestran contadores de visitas y descargas, y la app de escritorio AiBOX avisa de una instalación cuando termina bien. El recuento es anónimo: cada evento guarda solo el id de la app y el tipo de evento («visita», «descarga» o «instalación»). Ni dirección IP, ni navegador, ni cookies, ni marcas de tiempo, ni identificadores de dispositivo o de persona. Los eventos se agrupan en totales enteros por app en memoria y se guardan como mucho una vez cada 100 eventos o cada 5 minutos (con un límite diario de escrituras); solo conservamos los totales, nunca los eventos sueltos, y solo mientras se muestran los contadores. Los anuncios y la publicidad de la pantalla de inicio usan el mismo tipo de recuento: solo guardamos cuántas veces se mostró y se hizo clic en cada contenido, nunca quién lo vio.',
      },
      {
        h: 'Registro de uso anónimo',
        p: 'La app de escritorio AiBOX envía un breve registro de uso anónimo. Esto es lo que recogemos: versión de la app, sistema operativo y su versión, tipo de procesador, modelo del equipo, nombre del procesador y de la tarjeta gráfica, versión del controlador gráfico, número de núcleos, tamaño de la memoria y del disco, espacio libre, resolución de pantalla, idioma de la interfaz, las apps que AiBOX te ha instalado, el tipo de evento (instalación, inicio, señal diaria, desinstalación) y un identificador de instalación aleatorio creado en tu equipo. Esto no lo recogemos nunca: números de serie, nombre del equipo o del host, nombre de usuario o de cuenta, nombres o contenido de archivos, capturas de pantalla, teclas pulsadas, huellas de navegador ni direcciones IP; una dirección IP nunca se guarda. Sí guardamos un dato de región: el país donde está tu dispositivo, es decir, el código de país de dos letras que Cloudflare nos entrega en la petición — solo ese código y un recuento, sin IP y sin ubicación a nivel de ciudad o calle. Los registros van asociados solo a ese identificador aleatorio, que puedes restablecer en Ajustes; al restablecerlo se corta de inmediato el vínculo con todo lo enviado antes.',
      },
      {
        h: 'Desactivar el registro',
        p: 'Ajustes → Privacidad → Estadísticas de uso anónimas. Al desactivarlo se detiene el envío al momento: la app sigue funcionando igual y nada se queda en cola para más tarde. Los totales que ya llegaron son simples contadores, no se pueden relacionar con una persona y por eso se quedan en el conjunto.',
      },
      {
        h: 'Tu clave API',
        a: '',
        p: 'Tu clave se escribe solo en el archivo de configuración de la app de destino, en tu propio equipo. Nunca llega a nosotros: no tenemos ningún servicio que pudiera recibirla y tampoco la queremos.',
      },
      {
        h: 'La página de descarga',
        p: 'La versión y la suma de control que aparecen en la página de descarga se piden de forma anónima a la API pública de GitHub, con una caché local de 5 minutos. GitHub ve una petición normal a su API pública; nosotros no vemos nada.',
      },
      {
        h: 'Registros y diagnóstico',
        p: 'Los registros de la app se quedan en tu equipo. Cuando exportas un diagnóstico, eres tú quien decide enviar ese archivo; los secretos se borran antes de escribirlo.',
      },
      {
        h: 'Límites honestos',
        p: 'Cloudflare guarda registros de servidor estándar (dirección IP, página pedida) para su funcionamiento y su seguridad. No los usamos para crear perfiles ni los compartimos con anunciantes. Si eso cambia algún día, esta página lo dirá antes.',
      },
    ],
    contactH: 'Preguntas sobre esta página',
    contact: 'Escribe a hi@aibox.im: respondemos con palabras claras.',
  },
};

export default part;
