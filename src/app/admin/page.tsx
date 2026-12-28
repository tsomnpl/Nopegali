import Link from "next/link";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ServiceBoard } from "@/components/ServiceBoard";
import { StaffShell } from "@/components/StaffShell";
import { recentActivity } from "@/lib/activity";
import { prisma } from "@/lib/db";
import { formatFcfa } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";
import { formatDateTime, startOfToday } from "@/lib/time";

export default async function AdminDashboardPage() {
  const session = await requireStaffPage("/admin");
  const today = { gte: startOfToday() };
  const [ordersToday, reservationsToday, paidToday, orders, reservations, tableRequests, tickets] = await Promise.all([
    prisma.order.count({ where: { createdAt: today } }),
    prisma.reservation.count({ where: { createdAt: today } }),
    prisma.order.aggregate({ where: { paymentStatus: "PAID", createdAt: today }, _sum: { totalCents: true } }),
    prisma.order.findMany({
      where: { status: { in: ["PENDING", "ACCEPTED", "PREPARING", "READY", "SERVED"] } },
      include: { items: true, table: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.reservation.count({ where: { status: "PENDING" } }),
    prisma.tableRequest.count({ where: { status: "OPEN" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
  ]);
  const todo = [
    { label: "Nouvelles commandes", count: orders.filter((order) => order.status === "PENDING").length, href: "/admin/commandes" },
    { label: "Réservations à confirmer", count: reservations, href: "/admin/reservations" },
    { label: "Demandes des tables", count: tableRequests, href: "/salle" },
    { label: "Tickets support", count: tickets, href: "/admin/support" },
  ];

  const top = await prisma.orderItem.groupBy({
    by: ["name"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5,
  });

  const activity = await recentActivity();

  return (
    <StaffShell>
      <AutoRefresh />
      <h1 className="font-serif text-4xl">Tableau de bord</h1>
      <p className="mt-2 text-muted">
        Aujourd&apos;hui : {ordersToday} commande{ordersToday > 1 ? "s" : ""} · {reservationsToday} réservation
        {reservationsToday > 1 ? "s" : ""} · {formatFcfa(paidToday._sum.totalCents ?? 0)} encaissés
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {todo.map((entry) => (
          <Link key={entry.label} href={entry.href} className={`todo-card ${entry.count ? "has-items" : ""}`}>
            <span className="todo-card__count">{entry.count}</span>
            <span>{entry.label}</span>
          </Link>
        ))}
      </div>
      <h2 className="font-serif mt-10 text-3xl">Commandes en cours</h2>
      <ServiceBoard orders={orders} role={session.role} management />
      <section className="mt-10">
        <h2 className="font-serif text-3xl">Activité récente</h2>
        <ul className="card mt-4 grid gap-3">
          {activity.length === 0 ? <li>Aucune activité pour le moment.</li> : null}
          {activity.map((entry) => (
            <li key={entry.id} className="flex flex-wrap justify-between gap-x-4 text-sm">
              <span className="min-w-0 break-words">
                <strong>{entry.href ? <Link href={entry.href}>{entry.title}</Link> : entry.title}</strong> · {entry.detail}
              </span>
              <span className="text-muted">{formatDateTime(entry.at)}</span>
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
