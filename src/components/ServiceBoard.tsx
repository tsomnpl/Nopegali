import { formatFcfa, fulfillmentLabel, statusLabel } from "@/lib/format";
import { minutesSince } from "@/lib/time";
import { NextStepButtons } from "./StatusButtons";

export type BoardOrder = {
  id: string;
  number: string;
  status: string;
  paymentStatus: string;
  guestName: string;
  fulfillment: string;
  notes: string | null;
  totalCents: number;
  createdAt: Date;
  table: { label: string } | null;
  items: { id: string; quantity: number; name: string; notes: string | null; readyAt: Date | null }[];
};

const COLUMNS = [
  { title: "Nouvelles", statuses: ["PENDING"] },
  { title: "En préparation", statuses: ["ACCEPTED", "PREPARING"] },
  { title: "Prêtes", statuses: ["READY"] },
  { title: "Servies", statuses: ["SERVED"] },
];

/** `management` ajoute le client, le montant et la colonne d'encaissement. */
export function ServiceBoard({
  orders,
  role,
  management = false,
}: {
  orders: BoardOrder[];
  role: string;
  management?: boolean;
}) {
  const columns = management ? COLUMNS : COLUMNS.slice(0, 3);
  return (
    <div className={`board ${management ? "board--4" : ""}`}>
      {columns.map((column) => {
        const group = orders.filter((order) => column.statuses.includes(order.status));
        return (
          <section key={column.title} className="board__column" aria-label={column.title}>
            <h2 className="board__title">
              {column.title} <span className={`board__count ${group.length ? "has-items" : ""}`}>{group.length}</span>
            </h2>
            {group.length === 0 ? <p className="text-sm text-muted">Rien pour le moment.</p> : null}
            {group.map((order) => (
              <article key={order.id} className={`board__card ${order.status === "PENDING" ? "is-new" : ""}`}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-3xl text-chocolate">
                    {order.table?.label ?? fulfillmentLabel(order.fulfillment)}
                  </h3>
                  <span className="whitespace-nowrap text-sm font-semibold text-brown">{minutesSince(order.createdAt)} min</span>
                </div>
                <p className="text-xs text-muted">
                  {order.number}
                  {management ? ` · ${order.guestName}` : ""}
                </p>
                <ul className="mt-3 grid gap-1.5">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      <strong>{item.quantity} ×</strong> {item.name}
                      {item.notes ? <span className="text-muted"> ({item.notes})</span> : null}
                      {item.readyAt ? <span className="text-brown"> · prête</span> : null}
                    </li>
                  ))}
                </ul>
                {order.notes ? <p className="mt-3 text-sm font-medium text-brown">Instructions : {order.notes}</p> : null}
                {management ? (
                  <p className="mt-3 text-sm">
                    {formatFcfa(order.totalCents)} · {statusLabel(order.paymentStatus)}
                  </p>
                ) : null}
                <NextStepButtons
                  id={order.id}
                  status={order.status}
                  role={role}
                  unpaid={order.paymentStatus === "UNPAID"}
                />
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}
