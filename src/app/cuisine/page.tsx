import { AutoRefresh } from "@/components/AutoRefresh";
import { StaffShell } from "@/components/StaffShell";
import { OrderStatusButtons } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { fulfillmentLabel, statusLabel } from "@/lib/format";
import { isDrinkItem } from "@/lib/menu";
import { requireStaffPage } from "@/lib/session";
import { minutesSince } from "@/lib/time";

export default async function KitchenPage() {
  const session = await requireStaffPage("/cuisine");
  const active = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] } },
    include: { items: { include: { dish: { include: { category: true } } } }, table: true },
    orderBy: { createdAt: "asc" },
  });
  const orders = active
    .map((order) => ({ ...order, food: order.items.filter((item) => !isDrinkItem(item)) }))
    .filter((order) => order.food.length);

  return (
    <StaffShell>
      <AutoRefresh />
      <h1 className="font-serif text-4xl">Écran cuisine</h1>
      {orders.length === 0 ? <p className="mt-6 text-muted">Aucun plat à préparer.</p> : null}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {orders.map((order) => (
          <article key={order.id} className="card">
            <p className="kicker">{order.number}</p>
            <h2 className="font-serif text-3xl">{order.table?.label ?? fulfillmentLabel(order.fulfillment)}</h2>
            <p>
              {statusLabel(order.status)} · {minutesSince(order.createdAt)} min
            </p>
            <ul className="mt-3">
              {order.food.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name}
                  {item.notes ? ` — ${item.notes}` : ""}
                </li>
              ))}
            </ul>
            {order.notes ? <p className="mt-3 text-sm text-brown">Instructions : {order.notes}</p> : null}
            <div className="mt-4">
              <OrderStatusButtons id={order.id} status={order.status} role={session.role} />
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
