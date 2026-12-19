// 内容页片段：giveaway · fr
import type { PagesPartial } from '../pages.ts';

const part: Pick<PagesPartial, 'giveaway'> = {
  giveaway: {
  "title": "Distribution gratuite de codes d’activation",
  "lede": "À chaque distribution, une série limitée de codes d’activation est libérée. Passez la vérification humaine, cliquez une fois : seul le gagnant voit son code. Premier arrivé, premier servi.",
  "status": {
    "loading": "Vérification de la distribution…",
    "none": "Aucune distribution en cours pour le moment. Revenez bientôt.",
    "scheduled": "Prochaine distribution dans",
    "active": "Distribution en cours — premier arrivé, premier servi",
    "paused": "Distribution en pause — revenez bientôt",
    "ended": "Cette distribution est terminée",
    "soldOut": "Tous les codes de cette distribution ont été pris",
    "unavailable": "Le service de distribution est momentanément indisponible. Rechargez dans un instant.",
    "turnstileMissing": "La vérification humaine n’est pas encore configurée : la distribution est fermée.",
    "turnstileLoading": "Chargement de la vérification humaine…"
  },
  "labels": {
    "masked": "Le code n’apparaît qu’au gagnant — personne d’autre ne le voit",
    "maskedHint": "Un clic = un code. Premier arrivé, premier servi.",
    "remaining": "À prendre",
    "claimed": "Pris",
    "activated": "Déjà activés",
    "unit": "codes",
    "dailyRule": "{{daily}} codes par jour · {{days}} jour(s)",
    "nextDrop": "Prochaine série : {{time}}",
    "startsAt": "Première série : {{time}}",
    "latestClaimed": "Dernier code : pris — en attente d’activation dans AiBOX",
    "latestActivated": "Dernier code : activé ✓",
    "latestNone": "Aucun code pris pour l’instant — soyez le premier",
    "verified": "Vérifié",
    "verifying": "Vérification…",
    "turnstileHint": "Une vérification humaine rapide contre les robots. Une seconde suffit.",
    "beforeStart": "La distribution n’a pas encore commencé. Compte à rebours en cours.",
    "liveNow": "Ouvert — cliquez pour prendre un code",
    "waitNext": "Prochaine série dans"
  },
  "timezones": {
    "label": "Fuseau horaire d’affichage",
    "hint": "L’opérateur règle l’événement à l’heure de Pékin ; toutes les heures de cette page sont converties dans le fuseau choisi (UTC par défaut).",
    "utc": "UTC",
    "beijing": "Pékin",
    "tokyo": "Tokyo",
    "london": "Londres",
    "berlin": "Berlin",
    "newYork": "New York",
    "losAngeles": "Los Angeles",
    "sydney": "Sydney"
  },
  "claim": {
    "badge": "Gagné !",
    "button": "Prendre un code",
    "busy": "Prise en cours…",
    "codeLabel": "Votre code d’activation",
    "codeHint": "Affiché uniquement pour vous, et une seule fois sur cet écran. Copiez-le maintenant : quitter ou recharger la page ne l’affichera plus.",
    "copy": "Copier le code",
    "copied": "Copié",
    "stepsH": "Activer en trois étapes",
    "steps": [
      "Ouvrez AiBOX → Réglages → Activation.",
      "Collez ce code d’activation de 8 caractères dans le champ.",
      "Appuyez sur Activer. Cet ordinateur est débloqué ; conservez le code pour une restauration future."
    ],
    "warning": "Ne partagez pas ce code. Un code débloque une seule machine — si quelqu’un d’autre l’utilise d’abord, il ne fonctionnera pas pour vous."
  },
  "errors": {
    "turnstile-failed": "La vérification humaine a échoué. Recommencez-la et réessayez.",
    "rate-limited": "Trop d’essais depuis votre réseau. Attendez {{minutes}} minute(s) puis réessayez.",
    "session-required": "Votre session a expiré. Rechargez la page et vérifiez à nouveau.",
    "already-claimed": "Vous avez déjà pris un code dans cette distribution. Laissez le prochain à quelqu’un d’autre !",
    "ip-limit": "Ce réseau a atteint sa limite de codes pour cette distribution.",
    "daily-empty": "La série du jour vient d’être épuisée. Revenez à la prochaine heure de distribution.",
    "sold-out": "Tous les codes de cette distribution ont été pris.",
    "not-started": "La distribution n’a pas encore commencé.",
    "paused": "La distribution est en pause.",
    "ended": "Cette distribution est terminée.",
    "no-campaign": "Aucune distribution en cours pour le moment.",
    "bad-request": "La demande n’a pas abouti. Rechargez la page et réessayez.",
    "unavailable": "Le service de distribution est momentanément indisponible. Réessayez bientôt.",
    "generic": "Un problème est survenu. Rechargez la page et réessayez."
  },
  "rulesH": "Règles de la distribution",
  "rules": [
    "Chaque jour, la série du jour est libérée à l’heure de la première distribution (affichée dans le fuseau choisi ; UTC par défaut). Les codes non pris restent disponibles jusqu’à épuisement.",
    "Passez la vérification humaine puis cliquez sur « Prendre un code ». Seule la personne qui le prend voit le code.",
    "Un code débloque une seule machine : saisissez-le dans AiBOX → Réglages → Activation.",
    "Les codes gratuits sont des codes d’activation AiBOX ordinaires dans un lot dédié ; les codes achetés ou distribués normalement ne sont pas affectés."
  ],
  "footerNote": "Un code pour une machine. Les codes gratuits sont des codes AiBOX ordinaires d’un lot dédié et n’affectent pas les codes achetés. L’opérateur règle l’événement à l’heure de Pékin ; cette page convertit toutes les heures dans le fuseau choisi (UTC par défaut).",
  "back": "Retour à l’accueil"
},
};
export default part;
