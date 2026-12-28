import type { Prisma } from "@prisma/client";
import { isDrinkItem } from "./menu";
import type { SessionUser } from "./session";

/**
 * `Notification.audience` liste les rôles à prévenir. La gestion et l'administrateur reçoivent tout.
 * SIGNAL marque une étape de service déjà tracée dans le journal : elle sonne sans y être répétée.
 */
export const SIGNAL = "SIGNAL";

export function serviceSignal(authorId: string) {
  return `${SIGNAL},FLOOR,WAITER,CASHIER,by:${authorId}`;
}

export function orderAudience(items: Parameters<typeof isDrinkItem>[0][]) {
  return [
    "CASHIER",
    ...(items.some((item) => !isDrinkItem(item)) ? ["COOK"] : []),
    ...(items.some(isDrinkItem) ? ["BAR"] : []),
  ].join(",");
}

export function alertsWhere({ id, role }: SessionUser): Prisma.NotificationWhereInput {
  const notMine = { audience: { not: { contains: `by:${id}` } } };
  if (role === "ADMIN" || role === "MANAGER") return notMine;
  return { AND: [notMine, { audience: { contains: role } }] };
}
