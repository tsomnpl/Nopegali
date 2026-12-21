import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatFcfa, statusLabel } from "@/lib/format";

export default async function OrderTrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, table: true },
  });
  if (!order) notFound();

  return (
    <PublicShell>
      <PageHero kicker="Suivi" title={`Commande ${order.number}`} />
      <div className="container-page pb-16">
        <p>Statut : {statusLabel(order.status)}</p>
        <p>Paiement : {statusLabel(order.paymentStatus)}</p>
        {order.table ? <p>Table : {order.table.label}</p> : null}
        <div className="card-brand mt-6 max-w-xl">
          {order.items.map((item) => (
            <p key={item.id}>
              {item.quantity} × {item.name} · {formatFcfa(item.unitPriceCents * item.quantity)}
            </p>
          ))}
          <p className="mt-4">Total : {formatFcfa(order.totalCents)}</p>
        </div>
      </div>
    </PublicShell>
  );
}
