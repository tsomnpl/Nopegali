import { SIGNAL } from "./alerts";
import { prisma } from "./db";
import { statusLabel } from "./format";

const LIMIT = 30;

const ACTION_TITLES: Record<string, string> = {
  DISH_CREATE: "Plat ajouté",
  DISH_UPDATE: "Plat modifié",
  CATEGORY_SAVE: "Catégorie enregistrée",
  GALLERY_SAVE: "Galerie modifiée",
  PAGE_SAVE: "Page modifiée",
  SETTINGS_UPDATE: "Paramètres modifiés",
  STOCK_ADJUST: "Stock modifié",
  TABLE_REQUEST_DONE: "Demande de table traitée",
  SUPPORT_DONE: "Ticket traité",
  SUPPORT_REOPEN: "Ticket rouvert",
  TEAM_ROLE: "Accès donné",
  TEAM_REMOVE: "Accès retiré",
};

/** Fil unique pour l'administration : demandes des clients et actions de l'équipe. */
export async function recentActivity() {
  const [notifications, logs] = await Promise.all([
    prisma.notification.findMany({ where: { audience: { not: { startsWith: SIGNAL } } }, orderBy: { createdAt: "desc" }, take: LIMIT }),
    prisma.auditLog.findMany({
      // L'annulation par le client a déjà sa notification.
      where: { action: { not: "ORDER_CANCELLED_BY_CUSTOMER" } },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: LIMIT,
    }),
  ]);
  const idsOf = (entity: string) => logs.flatMap((log) => (log.entity === entity && log.entityId ? [log.entityId] : []));
  const [orders, reservations] = await Promise.all([
    prisma.order.findMany({ where: { id: { in: idsOf("Order") } }, select: { id: true, number: true } }),
    prisma.reservation.findMany({ where: { id: { in: idsOf("Reservation") } }, select: { id: true, code: true } }),
  ]);
  const references = new Map([
    ...orders.map((order) => [order.id, order.number] as const),
    ...reservations.map((reservation) => [reservation.id, reservation.code] as const),
  ]);

  function describe(log: (typeof logs)[number]) {
    const reference = references.get(log.entityId ?? "") ?? "";
    switch (log.action) {
      case "ORDER_STATUS":
        return { title: `Commande ${reference}`, detail: statusLabel(log.details ?? "") };
      case "PAYMENT_CONFIRMED":
        return { title: `Commande ${reference}`, detail: "Encaissée" };
      case "DRINKS_READY":
        return { title: `Commande ${reference}`, detail: "Boissons prêtes" };
      case "RESERVATION_STATUS":
        return { title: `Réservation ${reference}`, detail: statusLabel(log.details ?? "") };
      default:
        return { title: ACTION_TITLES[log.action] ?? log.action, detail: log.details };
    }
  }

  return [
    ...notifications.map((entry) => ({
      id: entry.id,
      at: entry.createdAt,
      title: entry.title,
      detail: entry.body,
      href: entry.href,
    })),
    ...logs.map((log) => {
      const { title, detail } = describe(log);
      const author = `par ${log.user?.name || log.user?.email || "l'équipe"}`;
      return { id: log.id, at: log.createdAt, title, detail: detail ? `${detail} · ${author}` : author, href: null };
    }),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, LIMIT);
}
