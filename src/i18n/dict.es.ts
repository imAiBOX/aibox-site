// Texto del sitio en español. Las claves que falten las completa dict.ts con el inglés (mergeFallback).
const dictEs = {
  brand: 'AiBOX.im',
  brandSub: 'Caja de herramientas de IA portátil',
  nav: {
    home: 'Inicio',
    catalog: 'Aplicaciones',
    collections: 'Colecciones',
    topicCoding: 'Herramientas de programación con IA',
    topicLocalModels: 'Ejecutar modelos en local',
    topicChatClients: 'Clientes de chat',
    download: 'Descargar',
    free: 'Códigos gratis',
    faq: 'Preguntas frecuentes',
    about: 'Acerca de AiBOX',
    feedback: 'Opiniones',
    privacy: 'Privacidad',
  },
  hero: {
    title: 'Lo instala y lo deja funcionando.',
    lede: 'La mayoría de las herramientas de IA te dejan un tutorial escrito para alguien que ya vive en una terminal. AiBOX se encarga de esa parte: lee tu equipo, instala en orden lo que falta, escribe tu clave y no para hasta que la aplicación responde de verdad.',
    cta: 'Descargar AiBOX',
    ctaHint: 'Windows 10/11 · macOS 12+ · portable, sin permisos de administrador, sin registro',
    secondary: 'Ver el catálogo de aplicaciones',
    logoAlt: 'Logotipo de AiBOX.im: una cara de robot pixelada sobre el nombre AiBOX.im',
  },
  shots: {
    title: 'Así es como se ve de verdad.',
    lede: 'Dos capturas sin retocar de AiBOX 0.1.73 en macOS. La misma interfaz se distribuye en Windows.',
    catalogAlt: 'Pantalla «Elige una aplicación» de AiBOX: un cuadro de búsqueda, filtros de categoría con su número y una cabecera que indica 44 aplicaciones, todas desbloqueadas con un solo código de activación.',
    catalogCap: 'Elige una aplicación. Cada categoría lleva un recuento en vivo; un solo código de activación cubre todo el catálogo.',
    netsecAlt: 'AiBOX Ajustes › Red y seguridad en macOS: una comprobación en cuatro líneas que avisa de un fallo de resolución DNS, con los botones «Restaurar automático (recomendado)» y «Usar DNS público» debajo.',
    netsecCap: 'Ajustes › Red y seguridad. Cuatro líneas dicen qué falla; cuando una herramienta de proxy ha cambiado el DNS, un clic devuelve el equipo a la configuración automática.',
  },
  steps: {
    title: 'Cuatro pasos. Nada más.',
    items: [
      {
        t: 'Descarga AiBOX',
        d: 'Un único archivo portable por plataforma. Doble clic y arranca. Sin instalador y sin confirmaciones de administrador.',
      },
      {
        t: 'Actívalo una vez',
        d: 'Un código de activación desbloquea un equipo. Lo pegas una sola vez: sin cuenta, sin suscripción y nada que renovar después.',
      },
      {
        t: 'Elige una aplicación',
        d: 'Elige del catálogo. Antes de tocar nada, AiBOX mira qué hay ya en este equipo.',
      },
      {
        t: 'Sigue lo que ves en pantalla',
        d: 'Instala en orden, rellena tu clave API y no lo da por terminado hasta que la aplicación responde de verdad.',
      },
    ],
    done: 'Hecho',
  },
  // Por qué no seguir el tutorial por tu cuenta: dónde se atasca la gente → qué hace AiBOX
  why: {
    title: '¿Y por qué no seguir el tutorial por mi cuenta?',
    lede: 'Porque todos los tutoriales están escritos para un equipo ya preparado. Estos son los tres puntos donde la gente se atasca de verdad, y lo que hace AiBOX en su lugar.',
    cards: [
      {
        h: 'Los tutoriales dan por hecho que el equipo está listo',
        p: 'Qué entorno, qué versión, en qué ruta, qué variable… ¿y si ya hay una versión antigua instalada? AiBOX primero lee el equipo, calcula qué falta e instala solo eso. El Node, Python y Git que ya usas se quedan tal como están.',
      },
      {
        h: 'Una marca verde no significa que ya funcione',
        p: 'AiBOX envía una petición real a través de la aplicación que acaba de configurar, y solo entonces la da por terminada. Si no vuelve nada, te dice en qué paso se ha quedado: con palabras normales, no en un archivo de registro que tengas que leer tú.',
      },
      {
        h: 'Cuando algo falla, el informe es un clic',
        p: 'Versión, paso y código de error: ves el texto completo antes de que se envíe nada, y a nosotros nos llegan datos en vez de un «no funciona». Lo lee una persona y la corrección sale en la siguiente versión.',
      },
    ],
  },
  catalog: {
    title: 'Catálogo de aplicaciones',
    lede: 'Generado en tiempo de compilación desde el repositorio público aibox-registry: la misma fuente de datos que lee el instalador.',
    sourceLive: 'En vivo · obtenido del registry',
    sourceFallback: 'Marcador · no se pudo conectar con el registry',
    difficulty: 'Dificultad',
    platforms: 'Plataformas',
    status: 'Estado',
    empty: 'Todavía no hay aplicaciones publicadas: el registry está en preparación.',
    difficultyLevel: (n: number) => `${n} / 5`,
    statusStable: 'Estable',
    statusPreview: 'Vista previa',
    statusBuilding: 'En desarrollo',
    statusPlanned: 'Planeada',
    statusAvailable: 'Disponible',
    statusReady: 'Lista',
    statusInstallable: 'Instalable',
  },
  home: {
    recommended: {
      title: 'Empieza por aquí',
      lede: 'Primero las recomendaciones editoriales; si no hay, ordenadas por descargas e instalaciones reales.',
      count: (n: number) => `Estas ${n}`,
      cta: 'Ver todas las aplicaciones',
      reasons: {
        beginnerOneKey: 'Lo más fácil · una clave para varios proveedores',
        oneKey: 'Una clave para varios proveedores',
        beginner: 'Dificultad baja, ideal como primera aplicación',
        popular: 'Mucha gente la usa',
        general: 'Funciona en cuanto se instala',
      },
    },
    categories: {
      title: 'Explorar por categoría',
      lede: 'La misma fuente de datos que el instalador. Los recuentos se actualizan en cada compilación.',
      all: 'Todas',
      jump: 'Ir a esta categoría',
    },
    allApps: {
      title: 'Todas las aplicaciones',
      count: (n: number) => `${n}`,
      open: 'Mostrar todas las aplicaciones',
      close: 'Cerrar la lista',
      hint: 'Todas las aplicaciones del catálogo, por categoría. Los enlaces se abren sin JavaScript porque todo está en la propia página.',
      searchPlaceholder: 'Buscar en todas las aplicaciones: nombre o categoría…',
      noMatches: 'No hay coincidencias: prueba con otra palabra o borra la búsqueda.',
      clear: 'Borrar',
      cta: 'Abrir la página del catálogo',
    },
  },
  footer: {
    note: 'No hace falta cuenta. Sin cookies de seguimiento.',
    copy: '© 2026 AiBOX.im · datos del catálogo desde GitHub, páginas generadas como HTML estático.',
    independent: 'Aibox es un proyecto comunitario independiente y no tiene relación con las webs oficiales de las aplicaciones que aparecen aquí.',
    github: 'GitHub',
    linksTitle: 'Páginas',
    builtAt: 'Compilado',
    staleHint: '¿Ves datos antiguos? Recarga',
  },
  labels: {
    viewGuide: 'Ver la guía',
    appFolder: 'Carpeta propia de la aplicación',
    officialBrandMark: 'Marca oficial',
    statsPaused: 'Estadísticas en pausa',
  },
  notice: {
    untranslated: (name: string) => `Esta página aún no está disponible en ${name}. Por ahora se muestra en inglés.`,
    englishVersion: 'English',
    downloadUpgrade:
      'Si usas AiBOX v0.1.20 o una versión anterior, actualiza primero. Hasta que lo hagas, sigue los pasos oficiales de desinstalación de OpenClaw, Cline, Continue, Pi y Nanobot. No desinstales ni reinstales estas aplicaciones desde AiBOX.',
  },
  seo: {
    home: {
      title: 'AiBOX - lo instala y lo deja funcionando | aibox.im',
      desc: 'AiBOX instala por ti las herramientas de IA de tu escritorio: revisa el PC, instala en orden, configura la clave de API y comprueba que funciona de verdad. Es portable, así que no necesitas permisos de administrador.',
    },
    apps: {
      title: 'Catálogo de aplicaciones: herramientas de IA que AiBOX puede instalar | aibox.im',
      desc: 'El catálogo de aplicaciones de AiBOX, con dificultad, plataformas compatibles y estado de un vistazo. Los datos vienen del registry de GitHub y se revisan cada día.',
    },
    collections: {
      coding: {
        title: '¿Qué herramienta de programación con IA elegir? — Instálala con AiBOX | aibox.im',
        desc: 'Comparamos siete herramientas de programación con IA: las que viven dentro de VS Code, las de terminal y los editores con IA integrada. Todas se pueden instalar con AiBOX.',
      },
      localModels: {
        title: 'Ejecuta modelos de IA en tu propio PC — Instálalos con AiBOX | aibox.im',
        desc: 'Modelos de IA abiertos en tu propio PC: sin clave de API, sin cuota mensual y con tus datos sin salir de la máquina. Primero elige el motor y luego el cliente que lo ejecuta.',
      },
      chatClients: {
        title: '¿Con qué cliente hablar con la IA? | aibox.im',
        desc: 'Comparamos seis clientes de chat con IA: la interfaz de cada día, el espacio de trabajo completo con memoria y herramientas MCP, y los frontales para rol. Todos se pueden instalar con AiBOX.',
      },
    },
    download: {
      title: 'Descargar AiBOX: versión portable para Windows y macOS, con checksums | aibox.im',
      desc: 'Descarga AiBOX portable para Windows o macOS. Sin instalador y sin permisos de administrador. Incluye versión, checksums SHA-256 y guías de SmartScreen y Gatekeeper.',
    },
    faq: {
      title: 'Preguntas frecuentes: instalar aplicaciones de IA sin terminal | aibox.im',
      desc: 'Respuestas sin rodeos. ¿Hace falta terminal? ¿Es seguro? ¿Y los permisos de administrador? ¿Cómo se desinstala? ¿Dónde se guarda la clave de API? ¿Y si la red falla?',
    },
    about: {
      title: 'Acerca de AiBOX: un proyecto comunitario independiente | aibox.im',
      desc: 'Qué es y qué no es AiBOX: un proyecto comunitario independiente, portable, que hace funcionar de verdad tus herramientas de IA de escritorio — con una suma de comprobación publicada para cada versión.',
    },
    feedback: {
      title: 'Opiniones: correo y envío desde la app | aibox.im',
      desc: '¿Te has topado con un fallo o con una instalación que no termina? Usa el envío con un clic desde la app o escribe a hi@aibox.im: ayuda mucho incluir el diagnóstico sin datos personales.',
    },
    giveaway: {
      title: "Entrega gratuita de códigos de activación | aibox.im",
      desc: "En cada entrega se libera un lote limitado de códigos. Supera la verificación humana, pulsa una vez y solo quien lo consigue ve su código. El primero que llega se lo queda.",
    },
    privacy: {
      title: 'Privacidad: sin cookies, sin cuenta, tu clave nunca pasa por nosotros | aibox.im',
      desc: 'La privacidad en AiBOX: sin cookies, sin cuenta, tu clave de API se queda en tu máquina, los registros son locales y nada de lo que hay aquí te identifica.',
    },
    gatekeeper: {
      title: 'Una aplicación no se abre en macOS: cuatro pasos con clic derecho | aibox.im',
      desc: 'Resuelve «no se puede verificar el desarrollador» en cuatro pasos: clic derecho → Abrir → permitir en Privacidad y seguridad → listo. También explicamos por qué pasa y cómo comprobar el checksum.',
    },
    smartscreen: {
      title: 'El aviso de SmartScreen de Windows: sigue la instalación en cuatro pasos | aibox.im',
      desc: '«Windows protegió tu PC» en cuatro pasos: Más información → Ejecutar de todas formas → confirmar → abrir. Incluye cómo comprobar el SHA-256.',
    },
    netcheck: {
      title: 'Autodiagnóstico de red: descargas lentas o error de red a medias | aibox.im',
      desc: 'Las descargas van lentas o la instalación se corta con un error de red. Comprueba cinco cosas: conexión a internet, acceso a GitHub, probar con otra red, hacer que AiBOX cambie de espejo y exportar el diagnóstico.',
    },
    openclaw: {
      title: 'Guía de instalación de OpenClaw 2026: configúralo sin terminal | aibox.im',
      desc: (pathCount: number, pathNames: string) =>
        `Guía de instalación de OpenClaw: instálalo en tres pasos, configura la clave de API de ${pathCount} formas (${pathNames}) y consulta los requisitos del sistema y las preguntas frecuentes.`,
    },
    landing: {
      title: (name: string) => `Guía de instalación y configuración de ${name} | aibox.im`,
      desc: (name: string, tagline: string) =>
        `Guía de instalación de ${name}: configúralo en tres pasos — ${tagline || 'requisitos del sistema, configuración del modelo y preguntas frecuentes en una sola página.'}`,
      descShort: (raw: string) => `${raw} — requisitos del sistema, versiones y preguntas frecuentes.`,
    },
  },
};

export default dictEs;
