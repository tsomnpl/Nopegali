import { StaffShell } from "@/components/StaffShell";
import { OrderStatusButtons } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { statusLabel } from "@/lib/format";

export default async function KitchenPage() {
  const orders = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] } },
    include: { items: true, table: true },
    orderBy: { createdAt: "asc" },
  });
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Écran cuisine</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {orders.map((order) => {
          const wait = Math.round((Date.now() - order.createdAt.getTime()) / 60000);
          return (
            <article key={order.id} className="card">
              <p className="kicker">{order.number}</p>
              <h2 className="font-serif text-3xl">{order.table?.label ?? order.fulfillment}</h2>
              <p>
                {statusLabel(order.status)} · {wait} min
              </p>
              <ul className="mt-3">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} × {item.name}
                    {item.notes ? ` — ${item.notes}` : ""}
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <OrderStatusButtons id={order.id} />
              </div>
            </article>
          );
        })}
      </div>
    </StaffShell>
  );
}
