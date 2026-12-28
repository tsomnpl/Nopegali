export function minutesSince(date: Date) {
  return Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
}
