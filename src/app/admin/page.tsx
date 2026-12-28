import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { StaffShell } from "@/components/StaffShell";
import { recentActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { formatFcfa } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";

export default async function AdminDashboardPage() {
  await requireStaffPage("/admin");
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [ordersToday, reservationsToday, openOrders, paid] = await Promise.all([
    prisma.order.count({ where: { createdAt: { gte: start } } }),
    prisma.reservation.count({ where: { createdAt: { gte: start } } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] } } }),
    prisma.order.aggregate({
      where: { paymentStatus: "PAID" },
      _sum: { totalCents: true },
    }),
  ]);

  const top = await prisma.orderItem.groupBy({
    by: ["name"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5,
  });

  const activity = await recentActivity();
  const time = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Lome" });

  return (
    <StaffShell>
      <AutoRefresh />
      <p className="kicker">Pilotage</p>
      <h1 className="font-serif mt-2 text-4xl">Tableau de bord</h1>
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        <div className="card">
          <p className="label">Commandes du jour</p>
          <p className="font-serif text-4xl">{ordersToday}</p>
        </div>
        <div className="card">
          <p className="label">Réservations du jour</p>
          <p className="font-serif text-4xl">{reservationsToday}</p>
        </div>
        <div className="card">
          <p className="label">En cours</p>
          <p className="font-serif text-4xl">{openOrders}</p>
        </div>
        <div className="card">
          <p className="label">Encaissé (confirmé)</p>
          <p className="font-serif text-3xl">{formatFcfa(paid._sum.totalCents ?? 0)}</p>
        </div>
      </div>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Activité récente</h2>
        <ul className="card mt-4 grid gap-3">
          {activity.length === 0 ? <li>Aucune activité pour le moment.</li> : null}
          {activity.map((entry) => (
            <li key={entry.id} className="flex flex-wrap justify-between gap-x-4 text-sm">
              <span className="min-w-0 break-words">
                <strong>{entry.href ? <Link href={entry.href}>{entry.title}</Link> : entry.title}</strong> · {entry.detail}
              </span>
              <span className="text-muted">{time.format(entry.at)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Plats les plus commandés</h2>
        <div className="mt-4 grid gap-2">
          {top.length === 0 ? <p>Pas encore de ventes enregistrées.</p> : null}
          {top.map((item) => (
            <div key={item.name} className="card">
              {item.name} · {item._sum.quantity ?? 0}
            </div>
          ))}
        </div>
      </section>
    </StaffShell>
  );
}
