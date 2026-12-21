import { StaffShell } from "@/components/StaffShell";
import { prisma } from "@/lib/db";
import { formatFcfa } from "@/lib/format";

export default async function AdminDashboardPage() {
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

  return (
    <StaffShell>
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
