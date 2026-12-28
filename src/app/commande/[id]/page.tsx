import Link from "next/link";
import { notFound } from "next/navigation";
import { CancelOrderButton } from "@/components/CancelOrderButton";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatFcfa, fulfillmentLabel, statusLabel } from "@/lib/format";

export default async function OrderTrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, table: true },
  });
  if (!order) notFound();
  const drinksReady = order.status === "PENDING" && order.items.some((item) => item.readyAt);

  return (
    <PublicShell>
      <PageHero kicker="Suivi" title={`Commande ${order.number}`} />
      <div className="container-page pb-16">
        <p>Statut : {statusLabel(order.status)}</p>
        <p>Paiement : {statusLabel(order.paymentStatus)}</p>
        <p>
          Réception : {fulfillmentLabel(order.fulfillment)}
          {order.table ? ` · ${order.table.label}` : ""}
        </p>
        <div className="card-brand mt-6 max-w-xl">
          {order.items.map((item) => (
            <p key={item.id}>
              {item.quantity} × {item.name} · {formatFcfa(item.unitPriceCents * item.quantity)}
            </p>
          ))}
          <p className="mt-4">Total : {formatFcfa(order.totalCents)}</p>
        </div>
        <div className="mt-6">
          {order.status === "PENDING" && order.paymentStatus === "UNPAID" && !drinksReady ? (
            <CancelOrderButton orderId={order.id} />
          ) : order.status === "CANCELLED" ? (
            <Link href="/menu" className="btn btn-outline-dark">
              Retour à la carte
            </Link>
          ) : drinksReady || ["ACCEPTED", "PREPARING", "READY"].includes(order.status) ? (
            <p className="text-sm text-muted">
              Votre commande est déjà prise en charge. Pour l&apos;annuler,{" "}
              <Link href="/contact" className="underline">
                contactez le restaurant
              </Link>
              .
            </p>
          ) : null}
        </div>
      </div>
    </PublicShell>
  );
}
