import { prisma } from "./db";
import { statusLabel } from "./format";

const LIMIT = 20;

/** Fil unique pour l'administration : demandes des clients et actions de l'équipe. */
export async function recentActivity() {
  const [notifications, logs] = await Promise.all([
    prisma.notification.findMany({ orderBy: { createdAt: "desc" }, take: LIMIT }),
    prisma.auditLog.findMany({
      where: { action: { in: ["ORDER_STATUS", "PAYMENT_CONFIRMED", "DRINKS_READY"] } },
      include: { user: true },
      orderBy: { createdAt: "desc" },
      take: LIMIT,
    }),
  ]);
  const orders = await prisma.order.findMany({
    where: { id: { in: logs.flatMap((log) => log.entityId ?? []) } },
    select: { id: true, number: true },
  });
  const numbers = new Map(orders.map((order) => [order.id, order.number]));

  return [
    ...notifications.map((entry) => ({ id: entry.id, at: entry.createdAt, title: entry.title, detail: entry.body })),
    ...logs.map((log) => ({
      id: log.id,
      at: log.createdAt,
      title: `Commande ${numbers.get(log.entityId ?? "") ?? "supprimée"}`,
      detail: `${
        log.action === "PAYMENT_CONFIRMED"
          ? "Encaissée"
          : log.action === "DRINKS_READY"
            ? "Boissons prêtes"
            : statusLabel(log.details ?? "")
      } · par ${log.user?.name || log.user?.email || "l'équipe"}`,
    })),
  ]
    .sort((a, b) => b.at.getTime() - a.at.getTime())
    .slice(0, LIMIT);
}
