// 内容页译文（download / faq / apps / landing / chrome）——Español
//
// 结构 = src/i18n/pages.ts 的 en 基线；只放**整组翻完**的分组，缺的分组整组回落英文
// （同一页里一半译文一半英文比整页英文更难看）。
// 加一组：把 en 里那一组整块抄下来逐条翻译，键名/插值占位符/数组长度都不许动。
import type { PagesPartial } from './pages.ts';
import part0 from './parts/about.es.ts';
import part1 from './parts/privacy.es.ts';
import part2 from './parts/docs.es.ts';
import part3 from './parts/feedback.es.ts';
import part4 from './parts/smartscreen.es.ts';
import part5 from './parts/gatekeeper.es.ts';
import part6 from './parts/netcheck.es.ts';
import part7 from './parts/openclaw.es.ts';
import part9 from './parts/giveaway.es.ts';
import part8 from './parts/collections.es.ts';

const dict: PagesPartial = {
  download: {
    title: 'Descargar AiBOX',
    lede: 'Un solo archivo. Haz doble clic y funciona: nada que instalar, sin permisos de administrador y sin tocar tu sistema. La primera vez pide un código de activación: un código desbloquea un equipo y puedes pedirlo en la página de comentarios.',
    win: {
      label: 'Windows',
      note: 'Windows 10/11 · 64 bits · portable',
      cta: 'Descargar para Windows',
      coming: '',
    },
    mac: {
      label: 'macOS',
      note: 'macOS 12+ · Universal · portable',
      cta: 'Descargar para macOS',
      help: '¿macOS no abre la aplicación? Lee la guía de Gatekeeper',
    },
    release: {
      heading: 'Esta versión',
      version: 'Versión',
      file: 'Archivo',
      size: 'Tamaño',
      sha: 'SHA-256',
      published: 'Publicado',
      copy: 'Copiar',
      copied: 'Copiado',
      checking: 'Buscando la última versión…',
      live: 'en vivo · API de GitHub',
      cached: 'en caché · 5 min',
      snapshot: 'instantánea del build',
      unavailable: 'Los datos de esta versión no están disponibles ahora mismo: el botón de arriba sigue funcionando.',
      allReleases: 'Todas las versiones en GitHub',
      shaNote: 'Compáralo con el archivo que has descargado. Deben coincidir exactamente; si no, no ejecutes el archivo.',
    },
    gatekeeper: {
      heading: '¿macOS no abre la aplicación?',
      body: 'Es Gatekeeper comprobando una aplicación que Apple aún no ha notarizado. Con unos clics queda abierta, sin usar la terminal.',
      cta: 'Ver los pasos',
    },
    smartscreen: {
      heading: '¿Windows dice «editor desconocido»?',
      body: 'La primera vez que abres un archivo descargado, Windows te pide confirmar. No es un aviso de virus sobre AiBOX. Cuatro clics y listo.',
      cta: 'Abrir la guía paso a paso',
    },
    integrity: {
      heading: 'Cómo saber que el archivo es auténtico',
      body: 'Cada archivo de versión tiene una suma SHA-256 pública, visible arriba. Además, AiBOX comprueba cada descarga contra el manifiesto integrado en la app antes de instalar nada.',
    },
    sources: {
      heading: 'Tres sitios desde los que descargar',
      lede: 'Los tres entregan el mismo archivo con la misma SHA-256. Empieza por GitHub; si va lento o no carga, elige uno de los otros dos.',
      default: 'Predeterminado',
      github: 'GitHub',
      githubNote: 'Predeterminado. Directo desde nuestra página pública de GitHub Releases.',
      zenodo: 'Zenodo',
      zenodoNote: 'Un archivo de ciencia abierta que conserva una copia permanente con DOI.',
      official: 'aibox.im',
      officialNote: 'Nuestro propio servidor: la copia de respaldo alojada en este sitio.',
    },
  },

  faq: {
    title: 'Preguntas frecuentes',
    lede: 'Respuestas claras a lo que la gente pregunta de verdad.',
    items: [
      {
        q: '¿Tengo que escribir comandos?',
        a: 'No. Todo son botones y clics: eliges una aplicación, sigues las indicaciones y pegas tu clave de API cuando te la piden. Nunca abres un terminal.',
      },
      {
        q: '¿Es seguro? ¿Me va a robar la clave de API?',
        a: 'Tu clave se escribe directamente en el archivo de configuración de la aplicación, en tu propio ordenador, y a partir de ahí es la aplicación la que habla con tu proveedor. AiBOX nunca la sube y ningún servidor de AiBOX la necesita: no podríamos leerla ni queriendo. La descarga en sí es verificable: cada versión publica su suma SHA-256 y AiBOX la comprueba antes de instalar cualquier cosa.',
      },
      {
        q: '¿Necesita permisos de administrador?',
        a: 'No. AiBOX es portable: sin instalador, sin cambios en el registro y sin avisos de administrador. Solo escribe en su propia carpeta de datos y en las aplicaciones que configura.',
      },
      {
        q: '¿Cómo lo desinstalo?',
        a: 'Borra el archivo de AiBOX: eso es toda la desinstalación. Guarda sus notas en una carpeta de datos pequeña que también puedes borrar. Las aplicaciones instaladas se desinstalan dentro de cada una.',
        link: { href: '/feedback/', label: '¿Algo no funciona? Cuéntanoslo' },
      },
      {
        q: '¿Dónde se guarda mi clave de API?',
        a: 'En el archivo de configuración de la aplicación de destino, dentro de tu carpeta de usuario. Puedes abrirlo, editarlo o borrarlo cuando quieras. AiBOX no lo sube a ningún sitio.',
      },
      {
        q: 'La descarga va lenta o la instalación se corta con errores de red',
        a: 'Suele ser un problema de acceso a la red. Hay una autocomprobación corta que puedes seguir: dos minutos y resuelve la mayoría de los casos.',
        link: { href: '/guides/network-selfcheck/', label: 'Abrir la autocomprobación de red' },
      },
      {
        q: 'Windows me avisa de «editor desconocido», ¿es grave?',
        a: 'Es SmartScreen haciendo su trabajo con aplicaciones sin firma: Windows simplemente no ha visto antes este archivo. Con cuatro clics sigues adelante, y la suma de comprobación de arriba demuestra que el archivo es nuestro.',
        link: { href: '/guides/smartscreen/', label: 'Abrir la guía de SmartScreen' },
      },
      {
        q: 'macOS dice que «no puede verificar el desarrollador», ¿puedo abrirlo igualmente?',
        a: 'Sí. Es Gatekeeper comprobando una aplicación que Apple aún no ha notarizado. Haz clic derecho sobre ella en Aplicaciones y elige Abrir, confirma y, si sigue bloqueando, permítelo una vez en Privacidad y seguridad. No volverá a preguntar.',
        link: { href: '/guides/gatekeeper/', label: 'Abrir la guía de Gatekeeper' },
      },
      {
        q: '¿Funciona en macOS?',
        a: 'Sí. También hay versión para macOS: macOS 12 o superior, funciona en Intel y en Apple Silicon, y es el mismo archivo portable: descárgalo, arrástralo a Aplicaciones y listo.',
        link: { href: '/download/', label: 'Ir a la página de descarga' },
      },
      {
        q: '¿Cuánto cuesta?',
        a: 'La descarga es gratis, pero para desbloquearlo en un equipo hace falta un código de activación (un código por dispositivo — se pide desde la página de comentarios). Sin suscripción y nada que renovar: solo pagas al proveedor del modelo que hay detrás de tu propia clave API, y nada en absoluto si usas Ollama en local.',
      },
      {
        q: '¿Puedo usar el mismo código en un segundo ordenador?',
        a: 'Un código desbloquea un equipo. Si cambias de PC, escríbenos desde la página de comentarios y trasladamos el código: no tienes que comprar otro para ti.',
        link: { href: '/feedback/', label: 'Pedir el traslado' },
      },
      {
        q: '¿Cómo paso un archivo del móvil al ordenador?',
        a: 'Abre Ajustes → Móvil dentro de AiBOX (0.1.69 y posteriores) y verás un código QR. Escanéalo con la cámara del móvil, abre cryptokey.im en el navegador del teléfono y los dos se conectan por tu propia wifi: el archivo va directo del móvil al ordenador y nunca se sube a nosotros.',
      },
      {
        q: 'Algo ha salido mal, ¿y ahora qué?',
        a: 'Cuando AiBOX muestra un error, pulsa «Enviar el informe» en esa pantalla: primero ves lo que se va a enviar, y los datos sensibles ya van borrados. También puedes exportar el archivo de diagnóstico y enviárnoslo por correo. Lo lee una persona.',
        link: { href: '/feedback/', label: 'Cómo informar de un problema' },
      },
    ],
  },

  apps: {
    title: 'Catálogo de aplicaciones',
    lede: 'Todo lo que AiBOX puede instalar por ti: dificultad, plataformas y estado de un vistazo.',
    sourceLive: 'en vivo · obtenido del registry',
    sourceFallback: 'marcador · no se pudo conectar con el registry',
    sourceNote: 'Los datos vienen del registry público de GitHub (aibox-registry) y se revisan cada día.',
    empty: 'Todavía no hay aplicaciones publicadas: el registry está en preparación.',
    viewGuide: 'Ver la guía',
    categories: {
      coding: 'Asistentes de programación',
      chat: 'Clientes de chat',
      'local-llm': 'Modelos locales',
      'local-server': 'Servidor local',
      audio: 'Audio',
      video: 'Vídeo',
      'image-tool': 'Herramientas de imagen',
      notes: 'Notas de reunión',
      translate: 'Traducción',
      knowledge: 'Conocimiento y notas',
      media: 'Medios y creatividad',
      agent: 'Agentes y pasarelas',
      devtool: 'Herramientas de desarrollo',
      automation: 'Automatización',
      productivity: 'Productividad',
      utility: 'Utilidades',
      other: 'Otras',
    },
    searchPlaceholder: 'Buscar aplicaciones: nombre o categoría…',
    noMatches: 'No hay coincidencias: prueba otra palabra o borra la búsqueda.',
    clear: 'Borrar',
    ctaH: '¿Quieres instalar alguna?',
    cta: 'Descargar AiBOX',
  },

  landing: {
    hero: {
      eyebrow: 'Guía de la aplicación',
      cta: 'Descargar AiBOX',
      jumpReq: 'Requisitos del sistema',
      jumpGuide: 'Guía de instalación',
      back: 'Volver al catálogo',
      iconNote: 'icono del registry',
    },
    requirements: {
      heading: 'Requisitos del sistema',
      nodeH: 'Versiones de Node.js',
      bundledH: 'No hace falta ningún entorno adicional',
      bundled: 'Esta aplicación lo trae todo: no hay que instalar Node.js, Python ni ningún otro entorno.',
      rec: 'Recomendado',
      ok: 'Compatible',
      bad: 'No compatible',
      nodeNote: '¿No lo tienes o es demasiado antiguo? AiBOX instala un Node.js compatible al lado y deja intacto el que ya tienes.',
      osH: 'Plataformas',
      dataH: 'Configuración y datos',
      configH: 'Archivo de configuración',
      dataNote: 'Todo se queda en tu equipo: no se sube nada. Para desinstalar, borra estas carpetas.',
      updatedH: 'Datos del registry actualizados',
      placeholder: 'marcador · no se pudo conectar con el registry',
    },
    install: {
      heading: 'Instalar en tres pasos',
      steps: [
        {
          t: 'Instalar AiBOX',
          d: 'Un solo archivo portable para Windows y macOS. Haz doble clic y funciona: sin instalador y sin permisos de administrador. La primera vez pide un código de activación: un código desbloquea un equipo y puedes pedirlo en la página de comentarios.',
          cta: 'Ir a la descarga',
        },
        {
          t: 'Elegir {name}',
          d: 'Abre el catálogo de aplicaciones de AiBOX, busca {name} y pulsa Instalar. AiBOX mira qué hay ya en tu equipo e instala solo lo que falta.',
          cta: '',
        },
        {
          t: 'Seguir el asistente',
          d: 'AiBOX comprueba la descarga. Si el asistente de escritorio ofrece configuración para tu aplicación, tu sistema y tu proveedor, revísala y confírmala ahí. Si prefieres hacerlo a mano, sigue la guía e introduce las credenciales en la aplicación. Al terminar, prueba la conexión en la aplicación.',
          cta: '',
        },
      ],
      done: 'Instalado hasta que funciona.',
      manual: '¿Prefieres hacerlo a mano? La guía completa está justo debajo.',
      manualCta: 'Leer la guía',
    },
    guide: {
      heading: 'Guía de instalación',
      lede: 'Los mismos pasos por escrito, a tu ritmo.',
      empty: 'La guía escrita de esta aplicación aún se está preparando. Los tres pasos de arriba ya te dejan funcionando.',
    },
    providers: {
      heading: 'Configurar el modelo o la clave de API',
      lede: 'Aquí ves los proveedores disponibles. Usa el asistente de escritorio cuando ofrezca configuración para tu caso, o sigue la guía de la aplicación para configurarlo en local.',
      local: 'Modelo local: no hace falta clave de API.',
      oauth: 'Mejor inicia sesión con tu cuenta: no hay clave que copiar.',
      apiKey: 'Necesitas una clave de API del proveedor.',
      getKey: 'Conseguir una clave',
      sharedWith: 'La misma clave sirve también para {count} aplicaciones más de aquí.',
      writtenTo: 'Ruta de configuración según el catálogo',
      tokensHubsDesc: 'API compatible con OpenAI y Anthropic: una clave para 49 modelos y crédito de pago por uso.',
      names: {
        openrouter: 'OpenRouter',
        TokensHubs: 'TokensHubs',
        anthropic: 'Anthropic (Claude)',
        openai: 'OpenAI',
        google: 'Google AI Studio',
        'claude-oauth': 'Suscripción de Claude',
        ollama: 'Ollama (local)',
        'openai-compatible': 'Cualquier servicio compatible con OpenAI',
        'nous-portal': 'Nous Portal',
        custom: 'Servicio propio',
      },
    },
    faq: {
      heading: 'Preguntas habituales',
      items: [
        {
          q: '¿En qué plataformas funciona {name}?',
          a: 'Funciona en {platforms}: instálalo con AiBOX en cualquiera de ellas.',
        },
        {
          q: '¿Es difícil instalar {name}?',
          a: 'Dificultad {difficulty} sobre 5. AiBOX se encarga de la descarga y de dejarlo listo; tú solo sigues el asistente y pegas una clave si la aplicación la necesita.',
        },
        {
          q: '¿Dónde guarda {name} mis datos?',
          a: 'Todo se queda en tu equipo: {dataPaths}. Para desinstalar, bórralo: nunca se sube nada.',
        },
        {
          q: '¿Algo no funciona?',
          a: 'Un paso desactualizado, un error que no entiendes, una errata: cuéntanoslo y lo corregimos en esta página.',
          link: { href: '/feedback/', label: 'Informar de un problema' },
        },
      ],
    },
    changelog: {
      heading: 'Versión y actualizaciones',
      versionH: 'Versión actual',
      updatedH: 'Datos del registry actualizados',
      upstreamH: 'Proyectos originales',
      dailyNote: 'Nuestro sondeo revisa las versiones cada 6 horas: cuando el proyecto original publica una nueva, esta página se actualiza.',
      liveNew: 'versión más reciente · recién comprobada',
      liveNote: 'Datos de la página generados el {stamp}; al abrirla se vuelve a comprobar la última versión en tu navegador.',
      unknown: 'no disponible',
    },
    feedback: {
      heading: '¿Dudas o problemas?',
      body: 'Un paso equivocado, un error confuso, una errata: usa la página de comentarios o escribe un correo, y alguien lo mirará.',
      cta: 'Abrir la página de comentarios',
    },
  },

  chrome: {
    skip: 'Ir al contenido',
  },
};

export default {
  ...dict,
  ...part0,
  ...part1,
  ...part2,
  ...part3,
  ...part4,
  ...part5,
  ...part6,
  ...part7,
  ...part8,
  ...part9,
} as PagesPartial;
