import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ContactForm } from "@/components/ContactForm";
import { LogoutButton } from "@/components/LogoutButton";
import { OrderProgress } from "@/components/OrderProgress";
import { PublicShell } from "@/components/PublicShell";
import { WhatsAppButton } from "@/components/WhatsAppIcon";
import { isClerkConfigured } from "@/lib/clerk";
import { prisma } from "@/lib/db";
import { formatFcfa, fulfillmentLabel, statusLabel } from "@/lib/format";
import { isStaff, staffHome } from "@/lib/roles";
import { getSession } from "@/lib/session";
import { getSettings } from "@/lib/settings";
import { formatDateTime } from "@/lib/time";
import { whatsappLink } from "@/lib/whatsapp";
import { HERO_IMAGE_PATH } from "../../../prisma/published-menu";

const ACTIVE = ["PENDING", "ACCEPTED", "PREPARING", "READY"];

export default async function AccountPage() {
  const session = await getSession();
  if (!session) redirect("/connexion");
  const [settings, orders, reservations, loyalty, tickets] = await Promise.all([
    getSettings(),
    prisma.order.findMany({
      where: { userId: session.id },
      include: { items: { include: { dish: true } }, table: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.reservation.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } }),
    prisma.loyaltyAccount.findUnique({ where: { userId: session.id } }),
    prisma.contactMessage.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const active = orders.filter((order) => ACTIVE.includes(order.status));
  const past = orders.filter((order) => !ACTIVE.includes(order.status));

  return (
    <PublicShell>
      {active.length ? <AutoRefresh /> : null}
      <section className="account-hero">
        <Image src={HERO_IMAGE_PATH} alt="" fill sizes="100vw" preload className="account-hero__image" />
        <div className="account-hero__shade" />
        <div className="container-page account-hero__content">
          <p className="home-hero__eyebrow">Mon espace</p>
          <h1 className="font-serif mt-3 text-5xl md:text-6xl">Bonjour {session.name}</h1>
          <div className="mt-7 flex flex-wrap gap-3">
            {isStaff(session.role) ? (
              <Link href={staffHome(session.role)} className="btn btn-gold">
                Ouvrir mon espace de travail
              </Link>
            ) : (
              <Link href="/menu" className="btn btn-gold">
                Commander
              </Link>
            )}
            <Link href="/reservation" className="btn btn-outline-light">
              Réserver une table
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page pb-20">
        <dl className="account-stats">
          <div>
            <dd>{orders.length}</dd>
            <dt>Commande{orders.length > 1 ? "s" : ""}</dt>
          </div>
          <div>
            <dd>{reservations.length}</dd>
            <dt>Réservation{reservations.length > 1 ? "s" : ""}</dt>
          </div>
          <div>
            <dd>{loyalty?.points ?? 0}</dd>
            <dt>Point{(loyalty?.points ?? 0) > 1 ? "s" : ""} fidélité</dt>
          </div>
        </dl>

        {active.length ? (
          <section className="mt-12">
            <h2 className="font-serif text-4xl text-chocolate">En ce moment</h2>
            <div className="mt-5 grid gap-4">
              {active.map((order) => (
                <Link key={order.id} href={`/commande/${order.id}`} className="account-active">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <strong className="font-serif text-3xl font-medium">
                      {order.table?.label ?? fulfillmentLabel(order.fulfillment)}
                    </strong>
                    <span>{formatFcfa(order.totalCents)}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">
                    {order.items.map((item) => `${item.quantity} × ${item.dish?.name ?? item.name}`).join(", ")}
                  </p>
                  <OrderProgress status={order.status} />
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12 grid gap-12 lg:grid-cols-2">
          <section>
            <h2 className="font-serif text-4xl text-chocolate">Mes commandes</h2>
            <div className="mt-5 grid gap-3">
              {orders.length === 0 ? (
                <div className="account-empty">
                  <p>Vous n&apos;avez pas encore commandé. La pâte, le riz et nos sauces vous attendent.</p>
                  <Link href="/menu" className="btn btn-sm mt-4">
                    Voir le menu
                  </Link>
                </div>
              ) : past.length === 0 ? (
                <p className="text-muted">Vos commandes terminées apparaîtront ici.</p>
              ) : null}
              {past.map((order) => {
                const photo = order.items.find((item) => item.dish?.photoUrl)?.dish?.photoUrl;
                return (
                  <Link key={order.id} href={`/commande/${order.id}`} className="account-row">
                    {photo ? <Image src={photo} alt="" width={64} height={64} unoptimized className="account-row__photo" /> : null}
                    <span className="min-w-0 flex-1">
                      <strong className="block text-chocolate">
                        {order.items.map((item) => item.dish?.name ?? item.name).join(", ")}
                      </strong>
                      <span className="text-sm text-muted">
                        {formatDateTime(order.createdAt)} · {formatFcfa(order.totalCents)}
                      </span>
                    </span>
                    <span className="badge">{statusLabel(order.status)}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="font-serif text-4xl text-chocolate">Mes réservations</h2>
            <div className="mt-5 grid gap-3">
              {reservations.length === 0 ? (
                <div className="account-empty">
                  <p>Aucune table réservée pour l&apos;instant.</p>
                  <Link href="/reservation" className="btn btn-sm mt-4">
                    Réserver une table
                  </Link>
                </div>
              ) : null}
              {reservations.map((reservation) => (
                <div key={reservation.id} className="account-row">
                  <span className="min-w-0 flex-1">
                    <strong className="block text-chocolate">
                      {reservation.date.split("-").reverse().join("/")} à {reservation.time}
                    </strong>
                    <span className="text-sm text-muted">
                      {reservation.partySize} pers. · {reservation.code}
                    </span>
                  </span>
                  <span className="badge">{statusLabel(reservation.status)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section id="support" className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-4xl text-chocolate">Besoin d&apos;aide ?</h2>
            <p className="mt-3 text-muted">Écrivez-nous sur WhatsApp, ou envoyez une demande et suivez-la ici.</p>
            <div className="mt-5">
              <WhatsAppButton
                href={whatsappLink(settings.whatsapp, `Bonjour Nopégali, je suis ${session.name}. J'ai besoin d'aide.`)}
              >
                Écrire sur WhatsApp
              </WhatsAppButton>
            </div>
            <div className="mt-6 grid gap-3">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="account-row">
                  <span className="min-w-0 flex-1">
                    <strong className="block text-chocolate">{ticket.code}</strong>
                    <span className="block truncate text-sm text-muted">{ticket.message}</span>
                  </span>
                  <span className="badge">{ticket.status === "DONE" ? "Traité" : "En attente"}</span>
                </div>
              ))}
            </div>
          </div>
          <ContactForm whatsapp={settings.whatsapp} name={session.name} email={session.email} />
        </section>

        <div className="mt-14 border-t border-line pt-8">
          <LogoutButton clerkEnabled={isClerkConfigured()} />
        </div>
      </div>
    </PublicShell>
  );
}
