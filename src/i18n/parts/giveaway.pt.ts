// 内容页片段：giveaway · pt
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Distribuição gratuita de códigos de ativação",
  "lede": "A cada rodada é liberado um lote limitado de códigos de ativação. Passe pela verificação humana, toque uma vez — só quem ganha vê o código. Quem chega primeiro leva.",
  "status": {
    "loading": "Verificando a rodada…",
    "none": "Nenhuma rodada em andamento agora. Volte em breve.",
    "scheduled": "A próxima rodada começa em",
    "active": "Rodada ativa — quem chega primeiro leva",
    "paused": "Rodada pausada — volte em breve",
    "ended": "Esta rodada terminou",
    "soldOut": "Todos os códigos desta rodada foram resgatados",
    "unavailable": "O serviço de distribuição está temporariamente indisponível. Atualize em instantes.",
    "turnstileMissing": "A verificação humana ainda não está configurada, então o resgate está fechado.",
    "turnstileLoading": "Carregando a verificação humana…"
  },
  "labels": {
    "masked": "O código só aparece para quem ganha — mais ninguém vê",
    "maskedHint": "Um toque resgata um código. Quem chega primeiro leva.",
    "remaining": "Disponíveis",
    "claimed": "Resgatados",
    "activated": "Já ativados",
    "unit": "códigos",
    "dailyRule": "{{daily}} códigos por dia · {{days}} dia(s)",
    "nextDrop": "Próximo lote: {{time}}",
    "startsAt": "Primeiro lote: {{time}}",
    "latestClaimed": "Último código: resgatado — aguardando ativação no AiBOX",
    "latestActivated": "Último código: ativado ✓",
    "latestNone": "Ninguém resgatou ainda — seja o primeiro",
    "verified": "Verificado",
    "verifying": "Verificando…",
    "turnstileHint": "Verificação humana rápida contra robôs. Leva um segundo.",
    "beforeStart": "A rodada ainda não começou. A contagem regressiva está rodando.",
    "liveNow": "Disponível agora — toque para resgatar",
    "waitNext": "Próximo lote em"
  },
  "timezones": {
    "label": "Fuso horário de exibição",
    "hint": "O evento é configurado no horário de Pequim; todos os horários desta página são convertidos para o fuso escolhido (UTC por padrão).",
    "utc": "UTC",
    "beijing": "Pequim",
    "tokyo": "Tóquio",
    "london": "Londres",
    "berlin": "Berlim",
    "newYork": "Nova York",
    "losAngeles": "Los Angeles",
    "sydney": "Sydney"
  },
  "claim": {
    "badge": "Você conseguiu!",
    "button": "Resgatar um código",
    "busy": "Resgatando…",
    "codeLabel": "Seu código de ativação",
    "codeHint": "Mostrado só para você e só uma vez nesta tela. Copie agora — sair ou atualizar a página não mostrará novamente.",
    "copy": "Copiar código",
    "copied": "Copiado",
    "stepsH": "Ative em três passos",
    "steps": [
      "Abra o AiBOX → Configurações → Ativação.",
      "Cole este código de ativação de 8 caracteres no campo.",
      "Toque em Ativar. Esta máquina está desbloqueada; guarde o código para futuras restaurações."
    ],
    "warning": "Não compartilhe este código. Um código desbloqueia apenas uma máquina — se outra pessoa usar antes, não funcionará para você."
  },
  "errors": {
    "turnstile-failed": "A verificação humana não passou. Conclua-a e tente novamente.",
    "rate-limited": "Muitas tentativas da sua rede. Aguarde {{minutes}} minuto(s) e tente novamente.",
    "session-required": "Sua sessão da página expirou. Atualize a página e verifique novamente.",
    "already-claimed": "Você já resgatou um código nesta rodada. Deixe o próximo para outra pessoa!",
    "ip-limit": "Esta rede atingiu o limite de resgates desta rodada.",
    "daily-empty": "O lote de hoje acabou de ser resgatado. Volte no próximo horário de liberação.",
    "sold-out": "Todos os códigos desta rodada foram resgatados.",
    "not-started": "A rodada ainda não começou.",
    "paused": "A rodada está pausada.",
    "ended": "Esta rodada terminou.",
    "no-campaign": "Nenhuma rodada em andamento agora.",
    "bad-request": "A solicitação não foi concluída. Atualize a página e tente novamente.",
    "unavailable": "O serviço de distribuição está temporariamente indisponível. Tente novamente em instantes.",
    "generic": "Algo deu errado. Atualize a página e tente novamente."
  },
  "rulesH": "Como funciona a rodada",
  "rules": [
    "Todo dia o lote é liberado no horário programado (exibido no fuso escolhido; UTC por padrão). Códigos não resgatados continuam disponíveis até acabarem.",
    "Passe pela verificação humana e toque em «Resgatar um código». Só quem resgata vê o código.",
    "Um código desbloqueia uma máquina: insira em AiBOX → Configurações → Ativação.",
    "Códigos gratuitos são códigos AiBOX normais de um lote próprio; não afetam códigos comprados ou distribuídos normalmente."
  ],
  "footerNote": "Um código para uma máquina. Códigos gratuitos são códigos AiBOX normais de um lote próprio e não afetam os comprados. O evento é configurado no horário de Pequim; esta página converte todos os horários para o fuso escolhido (UTC por padrão).",
  "back": "Voltar ao início"
},
};
export default part;
