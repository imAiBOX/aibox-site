// 内容页片段：giveaway · es
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Entrega gratuita de códigos de activación",
  "lede": "En cada entrega se libera un lote limitado de códigos. Supera la verificación humana, pulsa una vez y solo quien lo consigue ve su código. El primero que llega se lo queda.",
  "status": {
    "loading": "Comprobando la entrega…",
    "none": "No hay ninguna entrega en curso. Vuelve pronto.",
    "scheduled": "La próxima entrega empieza en",
    "active": "Entrega activa — el primero que llega se lo queda",
    "paused": "Entrega en pausa — vuelve pronto",
    "ended": "Esta entrega ha terminado",
    "soldOut": "Todos los códigos de esta entrega se han agotado",
    "unavailable": "El servicio de entrega no está disponible temporalmente. Recarga en un momento.",
    "turnstileMissing": "La verificación humana aún no está configurada, así que reclamar está cerrado por ahora.",
    "turnstileLoading": "Cargando la verificación humana…"
  },
  "labels": {
    "masked": "El código solo aparece para quien lo gana; nadie más lo ve",
    "maskedHint": "Un toque para reclamar un código. El primero que llega se lo queda.",
    "remaining": "Por reclamar",
    "claimed": "Reclamados",
    "activated": "Ya activados",
    "unit": "códigos",
    "dailyRule": "{{daily}} códigos al día · {{days}} día(s)",
    "nextDrop": "Próximo lote: {{time}}",
    "startsAt": "Primer lote: {{time}}",
    "latestClaimed": "Último código: reclamado — esperando activación en AiBOX",
    "latestActivated": "Último código: activado ✓",
    "latestNone": "Nadie ha reclamado aún: sé el primero",
    "verified": "Verificado",
    "verifying": "Verificando…",
    "turnstileHint": "Verificación humana rápida contra bots. Tarda un segundo.",
    "beforeStart": "La entrega aún no ha empezado. La cuenta atrás está en marcha.",
    "liveNow": "Ya disponible: toca para reclamar",
    "waitNext": "Próximo lote en"
  },
  "timezones": {
    "label": "Zona horaria de visualización",
    "hint": "La actividad se configura en hora de Pekín; todas las horas de esta página se convierten a la zona elegida (UTC por defecto).",
    "utc": "UTC",
    "beijing": "Pekín",
    "tokyo": "Tokio",
    "london": "Londres",
    "berlin": "Berlín",
    "newYork": "Nueva York",
    "losAngeles": "Los Ángeles",
    "sydney": "Sídney"
  },
  "claim": {
    "badge": "¡Conseguido!",
    "button": "Reclamar un código",
    "busy": "Reclamando…",
    "codeLabel": "Tu código de activación",
    "codeHint": "Se muestra solo para ti y solo una vez en esta pantalla. Cópialo ahora: si sales o recargas la página no volverá a aparecer.",
    "copy": "Copiar código",
    "copied": "Copiado",
    "stepsH": "Activa en tres pasos",
    "steps": [
      "Abre AiBOX → Ajustes → Activación.",
      "Pega este código de activación de 8 caracteres en el campo.",
      "Pulsa Activar. Este equipo queda desbloqueado; guarda el código por si necesitas restaurarlo."
    ],
    "warning": "No compartas este código. Un código desbloquea una sola máquina; si otra persona lo usa antes, no funcionará para ti."
  },
  "errors": {
    "turnstile-failed": "No se superó la verificación humana. Complétala de nuevo e inténtalo otra vez.",
    "rate-limited": "Demasiados intentos desde tu red. Espera {{minutes}} minuto(s) e inténtalo de nuevo.",
    "session-required": "Tu sesión de página ha caducado. Recarga la página y verifica otra vez.",
    "already-claimed": "Ya reclamaste un código en esta entrega. ¡Deja el siguiente para otra persona!",
    "ip-limit": "Esta red ha alcanzado su límite de códigos para esta entrega.",
    "daily-empty": "El lote de hoy se acaba de agotar. Vuelve a la próxima hora de entrega.",
    "sold-out": "Todos los códigos de esta entrega se han reclamado.",
    "not-started": "La entrega aún no ha empezado.",
    "paused": "La entrega está en pausa.",
    "ended": "Esta entrega ha terminado.",
    "no-campaign": "No hay ninguna entrega en curso.",
    "bad-request": "La solicitud no se completó. Recarga la página e inténtalo de nuevo.",
    "unavailable": "El servicio de entrega no está disponible temporalmente. Inténtalo de nuevo en un momento.",
    "generic": "Algo salió mal. Recarga la página e inténtalo de nuevo."
  },
  "rulesH": "Cómo funciona la entrega",
  "rules": [
    "Cada día se libera el lote a la hora programada (mostrada en la zona elegida; UTC por defecto). Los códigos no reclamados siguen disponibles hasta agotarse.",
    "Supera la verificación humana y pulsa «Reclamar un código». Solo quien lo reclama ve el código.",
    "Un código desbloquea una máquina: introdúcelo en AiBOX → Ajustes → Activación.",
    "Los códigos gratuitos son códigos AiBOX normales de un lote propio; no afectan a los códigos comprados o entregados normalmente."
  ],
  "footerNote": "Un código para una máquina. Los códigos gratuitos son códigos AiBOX normales de un lote propio y no afectan a los comprados. La actividad se configura en hora de Pekín; esta página convierte todas las horas a la zona elegida (UTC por defecto).",
  "back": "Volver al inicio"
},
};
export default part;
