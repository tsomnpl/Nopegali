import { StaffShell } from "@/components/StaffShell";
import { OrderStatusButtons } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { formatFcfa, statusLabel } from "@/lib/format";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { items: true, table: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Commandes</h1>
      <div className="mt-6 grid gap-4">
        {orders.map((order) => (
          <article key={order.id} className="card">
            <p className="kicker">{order.number}</p>
            <h2 className="font-serif text-2xl">
              {order.guestName} · {statusLabel(order.status)}
            </h2>
            <p className="text-sm text-muted">
              {order.fulfillment} · {order.table?.label ?? "sans table"} · {formatFcfa(order.totalCents)} ·{" "}
              {statusLabel(order.paymentStatus)}
            </p>
            <ul className="mt-3 text-sm">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name}
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <OrderStatusButtons id={order.id} />
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
