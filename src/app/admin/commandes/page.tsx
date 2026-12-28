import { AutoRefresh } from "@/components/AutoRefresh";
import { StaffShell } from "@/components/StaffShell";
import { OrderStatusButtons } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { formatFcfa, fulfillmentLabel, statusLabel } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";

export default async function AdminOrdersPage() {
  const session = await requireStaffPage("/admin/commandes");
  const orders = await prisma.order.findMany({
    include: { items: true, table: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <StaffShell>
      <AutoRefresh />
      <h1 className="font-serif text-4xl">Commandes</h1>
      <div className="mt-6 grid gap-4">
        {orders.map((order) => (
          <article key={order.id} className="card">
            <p className="kicker">{order.number}</p>
            <h2 className="font-serif text-2xl">
              {order.guestName} · {statusLabel(order.status)}
            </h2>
            <p className="text-sm text-muted">
              {fulfillmentLabel(order.fulfillment)}
              {order.table ? ` · ${order.table.label}` : ""} · {order.guestPhone} · {formatFcfa(order.totalCents)} ·{" "}
              {statusLabel(order.paymentStatus)}
            </p>
            <ul className="mt-3 text-sm">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name}
                  {item.readyAt ? " · prête" : ""}
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <OrderStatusButtons
                id={order.id}
                status={order.status}
                role={session.role}
                unpaid={order.paymentStatus === "UNPAID" && order.status !== "CANCELLED"}
              />
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
