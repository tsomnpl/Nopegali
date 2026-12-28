import { AutoRefresh } from "@/components/AutoRefresh";
import { ServiceBoard } from "@/components/ServiceBoard";
import { StaffShell } from "@/components/StaffShell";
import { prisma } from "@/lib/db";
import { isDrinkItem } from "@/lib/menu";
import { requireStaffPage } from "@/lib/session";

export default async function KitchenPage() {
  const session = await requireStaffPage("/cuisine");
  const active = await prisma.order.findMany({
    where: { status: { in: ["PENDING", "ACCEPTED", "PREPARING", "READY"] } },
    include: { items: { include: { dish: { include: { category: true } } } }, table: true },
    orderBy: { createdAt: "asc" },
  });
  const orders = active
    .map((order) => ({ ...order, items: order.items.filter((item) => !isDrinkItem(item)) }))
    .filter((order) => order.items.length);

  return (
    <StaffShell>
      <AutoRefresh />
      <h1 className="font-serif text-4xl">Cuisine</h1>
      <p className="mt-2 text-muted">Les nouvelles commandes arrivent toutes seules, avec un son.</p>
      <ServiceBoard orders={orders} role={session.role} />
    </StaffShell>
  );
}
