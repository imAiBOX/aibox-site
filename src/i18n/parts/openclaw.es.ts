// 内容页片段：openclaw · Español（未交付 → 整组回落英文）
//
// 为什么按「组 × 语种」拆文件：译文可以成批并行产出，一个文件只装一组，
// 谁写谁的，互不覆盖。结构/插值占位符/数组长度必须与 pages.ts 的 en 同名组完全一致
// （parts.test.mjs 逐条钉住）——一半译文一半英文的页面比整页英文更难看。
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'openclaw'> = {
  openclaw: {
    hero: {
      eyebrow: 'Guía de la aplicación',
      lede: 'OpenClaw conecta los modelos grandes con tus chats: Telegram, WhatsApp y más. AiBOX lo instala y rellena tu clave.',
      cta: 'Descargar AiBOX',
      jumpReq: 'Requisitos del sistema',
      jumpConfig: 'Configurar la clave',
      back: 'Volver al catálogo',
      alt: 'Logo de langosta de OpenClaw',
    },
    requirements: {
      heading: 'Requisitos del sistema',
      nodeH: 'Node.js (el motor sobre el que corre OpenClaw)',
      rec: 'Recomendado',
      ok: 'Compatible',
      bad: 'No compatible con OpenClaw',
      nodeNote: '¿Tu Node es demasiado antiguo? AiBOX instala al lado una versión reciente compatible y no toca el Node que ya tienes.',
      osH: 'Sistemas',
      placeholder: 'en preparación · catálogo no disponible',
    },
    install: {
      heading: 'Instalar en tres pasos',
      steps: [
        {
          t: 'Instalar AiBOX',
          d: 'Un solo archivo portable para Windows y macOS. Haz doble clic y funciona: sin instalador y sin permisos de administrador.',
          cta: 'Ir a la descarga',
        },
        { t: 'Elegir OpenClaw', d: 'AiBOX mira qué tiene ya tu equipo y luego instala lo que falta, en orden y solo.', cta: '' },
        { t: 'Seguir al asistente', d: 'Rellena tu clave API, escribe el archivo de configuración y envía un mensaje de prueba real. Tú solo haces clic.', cta: '' },
      ],
      done: 'Instalado quiere decir que ya funciona.',
    },
    config: {
      heading: 'Configurar la clave API — {count} caminos',
      lede: 'Una clave API (una contraseña larga que demuestra que la petición viene de ti) permite que OpenClaw hable con un proveedor de modelos. Elige el camino que te encaje.',
      autoNote: 'Si instalas desde AiBOX, este paso se hace solo. Esta página es para quien prefiere hacerlo a mano.',
      safetyH: 'Tres reglas para tu clave',
      safety: [
        'No se la envíes a nadie: ningún servicio de soporte necesita tu clave.',
        'Tápala en las capturas de pantalla y en los chats.',
        'Si se filtra, revócala en el panel del proveedor y crea otra.',
      ],
      writeH: 'Dónde se escribe la clave',
      writeNote: 'En el archivo de configuración propio de OpenClaw, dentro de tu carpeta de usuario. AiBOX hace una copia de seguridad antes de escribir y conserva tus otros ajustes.',
      getKeyH: 'Cómo conseguir una clave',
      sharedWith: 'La misma clave sirve para otras {count} aplicaciones de aquí.',
      paths: [
        {
          id: 'openrouter',
          name: 'OpenRouter',
          tag: 'Recomendado',
          rebate: 'Aviso de afiliación: si te registras con nuestro enlace podemos ganar una comisión, y eso nunca cambia lo que tú pagas.',
          why: 'Una clave para todos los modelos y acepta tarjetas en yuanes. La opción por defecto para empezar.',
          steps: ['Abre openrouter.ai/keys e inicia sesión.', 'Añade un saldo pequeño: se aceptan tarjetas en yuanes.', 'Pulsa «Create Key» y copia el texto que aparece.'],
          keyHint: 'Empieza por sk-or-v1-…',
          note: '',
        },
        {
          id: 'anthropic',
          name: 'Anthropic (Claude)',
          tag: '',
          rebate: '',
          why: 'La API oficial de Claude: la vía directa con quien lo hace.',
          steps: ['Abre console.anthropic.com y regístrate o inicia sesión.', 'Añade saldo en Ajustes → Billing.', 'Abre Ajustes → Keys y pulsa «Create Key».'],
          keyHint: 'Empieza por sk-ant-…',
          note: '',
        },
        {
          id: 'openai',
          name: 'OpenAI',
          tag: '',
          rebate: '',
          why: 'La API oficial de OpenAI para los modelos GPT.',
          steps: ['Abre platform.openai.com y regístrate o inicia sesión.', 'Añade saldo: hace falta una tarjeta de pago.', 'Abre API keys y pulsa «Create new secret key».'],
          keyHint: 'Empieza por sk-…',
          note: '',
        },
        {
          id: 'google',
          name: 'Google AI Studio',
          tag: '',
          rebate: '',
          why: 'Basta con una cuenta de Google, y hay una cuota gratuita para probar.',
          steps: ['Abre aistudio.google.com e inicia sesión con tu cuenta de Google.', 'Pulsa «Create API key».', 'Copia el texto que aparece.'],
          keyHint: 'Empieza por AIza…',
          note: '',
        },
        {
          id: 'claude-oauth',
          name: 'Suscripción de Claude',
          tag: '',
          rebate: '',
          why: '¿Ya pagas Claude? Reutiliza tu suscripción: no hay clave que copiar, solo inicias sesión.',
          steps: ['Elige la opción de inicio de sesión de Claude en el asistente.', 'Inicia sesión con tu cuenta de Claude y aprueba el acceso.', 'Listo: se usa la cuota de tu suscripción y no compras nada más.'],
          keyHint: 'Sin clave: inicias sesión',
          note: '',
        },
        {
          id: 'ollama',
          name: 'Ollama local',
          tag: '',
          rebate: '',
          why: 'Funciona sin conexión y gratis en tu propio equipo. Necesita 8 GB de memoria o más, y la descarga del modelo tarda un rato.',
          steps: ['Instala Ollama desde ollama.com/download.', 'Descarga un modelo pequeño (el asistente te sugiere uno).', 'Haz que OpenClaw apunte a la dirección local http://127.0.0.1:11434.'],
          keyHint: 'No hace falta clave',
          note: 'AiBOX todavía no admite este camino: por ahora configúralo a mano.',
        },
      ],
      tokensHubsPath: {
        tag: 'Recomendado',
        why: 'Una clave para 49 modelos: Claude, GPT, Gemini y más. Es un servicio de relevo compatible con OpenAI y Anthropic, por saldo, que se recarga con USDT, WeChat o Alipay.',
        steps: [
          'Regístrate o inicia sesión en tokenshubs.com/login.',
          'Recarga en la página Recharge: se aceptan USDT (TRC20), WeChat y Alipay.',
          'Abre la página API keys, pulsa «New key» y copia el texto que empieza por sk-TH-.',
        ],
        keyHint: 'Empieza por sk-TH-…',
      },
    },
    faq: {
      heading: 'Preguntas frecuentes',
      items: [
        {
          q: '¿Tengo que escribir comandos?',
          a: 'No. AiBOX es todo botones y clics: eliges OpenClaw, sigues las indicaciones y pegas tu clave cuando te la pida. Nunca abres una terminal.',
        },
        {
          q: '¿OpenClaw es gratis?',
          a: 'OpenClaw en sí es gratis y de código abierto: también puedes instalarlo por tu cuenta. Instalarlo a través de AiBOX sí pide un código de activación de AiBOX, porque el código es lo que desbloquea el instalador.',
        },
        {
          q: '¿Dónde se guarda mi clave API?',
          a: 'En el archivo de configuración de OpenClaw, en tu propio ordenador (~/.config/openclaw/openclaw.json5). Nunca pasa por nosotros: no tenemos ningún servidor que pueda verla.',
        },
        {
          q: 'Mi Node.js es antiguo, ¿AiBOX va a cambiar mi sistema?',
          a: 'AiBOX instala una versión reciente compatible junto a la tuya. El Node que ya tienes se queda como está.',
        },
        {
          q: '¿Funciona en macOS?',
          a: 'OpenClaw funciona en Windows y macOS, y AiBOX también. Elige tu sistema en la página de descarga: el archivo para macOS necesita macOS 12 o posterior.',
          link: { href: '/download/', label: 'Ir a la página de descarga' },
        },
        {
          q: 'Windows dice «editor desconocido», ¿es malo?',
          a: 'Es SmartScreen haciendo su trabajo con aplicaciones sin firma: Windows simplemente no ha visto antes este archivo. Con cuatro clics sigues adelante.',
          link: { href: '/guides/smartscreen/', label: 'Abrir la guía de SmartScreen' },
        },
      ],
    },
    changelog: {
      heading: 'Versiones y actualizaciones',
      versionH: 'Versión actual',
      updatedH: 'Datos del catálogo actualizados',
      upstreamH: 'Proyectos originales',
      dailyNote: 'La versión y las sumas de comprobación se vuelven a comprobar solas cada 6 horas: cuando el proyecto original publica algo nuevo, esta página se actualiza con él.',
      releases: 'Publicaciones originales',
      unknown: 'no disponible',
    },
    feedback: {
      heading: '¿Algo va mal?',
      body: 'Un paso roto, un mensaje de error, una errata: usa la página de comentarios o escribe un correo, y lo lee una persona.',
      cta: 'Abrir la página de comentarios',
    },
  },
};
export default part;
