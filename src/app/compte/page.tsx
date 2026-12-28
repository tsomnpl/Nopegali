import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicShell } from "@/components/PublicShell";
import { LogoutButton } from "@/components/LogoutButton";
import { PageHero } from "@/components/PageHero";
import { prisma } from "@/lib/db";
import { formatFcfa, statusLabel } from "@/lib/format";
import { isClerkConfigured } from "@/lib/clerk";
import { isStaff, staffHome } from "@/lib/roles";
import { getSession } from "@/lib/session";

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/connexion");
  const [orders, reservations, loyalty] = await Promise.all([
    prisma.order.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
    prisma.reservation.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
    prisma.loyaltyAccount.findUnique({ where: { userId: session.id } }),
  ]);

  return (
    <PublicShell>
      <PageHero kicker="Espace client" title={`Bonjour ${session.name}`} />
      <div className="container-page pb-16">
        <p>Points fidélité : {loyalty?.points ?? 0}</p>
        <div className="mt-4">
          <LogoutButton clerkEnabled={isClerkConfigured()} />
        </div>
        {isStaff(session.role) ? (
          <p className="mt-5">
            <Link href={staffHome(session.role)} className="btn btn-gold">
              Ouvrir mon espace de travail
            </Link>
          </p>
        ) : null}
        <section className="mt-10">
          <h2 className="font-serif text-3xl">Commandes</h2>
          <div className="mt-4 grid gap-3">
            {orders.length === 0 ? <p>Aucune commande.</p> : null}
            {orders.map((order) => (
              <Link key={order.id} href={`/commande/${order.id}`} className="card-brand">
                {order.number} · {statusLabel(order.status)} · {formatFcfa(order.totalCents)}
              </Link>
            ))}
          </div>
        </section>
        <section className="mt-10">
          <h2 className="font-serif text-3xl">Réservations</h2>
          <div className="mt-4 grid gap-3">
            {reservations.length === 0 ? <p>Aucune réservation.</p> : null}
            {reservations.map((reservation) => (
              <div key={reservation.id} className="card-brand">
                {reservation.code} · {reservation.date} {reservation.time} · {statusLabel(reservation.status)}
              </div>
            ))}
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
