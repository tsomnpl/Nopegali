const LOME = "Africa/Lome";

export function minutesSince(date: Date) {
  return Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
}

export function formatDateTime(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: LOME }).format(date);
}

/** Lomé est à UTC+0 toute l'année : minuit UTC est minuit au restaurant. */
export function startOfToday() {
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  return start;
}
