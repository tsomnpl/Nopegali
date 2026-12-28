import { AutoRefresh } from "@/components/AutoRefresh";
import { StaffShell } from "@/components/StaffShell";
import { DrinksReadyButton } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { fulfillmentLabel } from "@/lib/format";
import { DRINKS_CATEGORY } from "@/lib/menu";
import { requireStaffPage } from "@/lib/session";
import { minutesSince } from "@/lib/time";

export default async function DrinksPage() {
  await requireStaffPage("/boissons");
  const pendingDrinks = { readyAt: null, dish: { category: { slug: DRINKS_CATEGORY } } };
  const [orders, drinkCount] = await Promise.all([
    prisma.order.findMany({
      where: { status: { notIn: ["CANCELLED", "COMPLETED"] }, items: { some: pendingDrinks } },
      include: { items: { where: pendingDrinks }, table: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.dish.count({ where: { category: { slug: DRINKS_CATEGORY }, isAvailable: true, priceConfirmed: true } }),
  ]);

  return (
    <StaffShell>
      <AutoRefresh />
      <h1 className="font-serif text-4xl">Boissons</h1>
      <p className="mt-2 text-muted">Les nouvelles boissons arrivent toutes seules, avec un son.</p>
      {drinkCount === 0 ? (
        <p className="mt-6 text-muted">
          Aucune boisson n&apos;est encore publiée à la carte. La gestion peut en ajouter depuis la page Menu.
        </p>
      ) : orders.length === 0 ? (
        <p className="mt-6 text-muted">Aucune boisson à servir.</p>
      ) : null}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {orders.map((order) => (
          <article key={order.id} className="board__card is-new">
            <p className="text-xs text-muted">{order.number}</p>
            <h2 className="font-serif text-3xl">{order.table?.label ?? fulfillmentLabel(order.fulfillment)}</h2>
            <p>
              {order.guestName} · {minutesSince(order.createdAt)} min
            </p>
            <ul className="mt-3">
              {order.items.map((item) => (
                <li key={item.id}>
                  {item.quantity} × {item.name}
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <DrinksReadyButton id={order.id} />
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
