import { StaffShell } from "@/components/StaffShell";
import { TicketStatusButton } from "@/components/StatusButtons";
import { WhatsAppButton } from "@/components/WhatsAppIcon";
import { prisma } from "@/lib/db";
import { statusLabel } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";
import { formatDateTime } from "@/lib/time";
import { whatsappLink } from "@/lib/whatsapp";

export default async function AdminSupportPage() {
  await requireStaffPage("/admin/support");
  const [open, done, quotes] = await Promise.all([
    prisma.contactMessage.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "asc" } }),
    prisma.contactMessage.findMany({ where: { status: "DONE" }, orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.eventQuote.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Support</h1>
      <p className="mt-3 text-muted">
        {open.length === 0 ? "Aucun ticket en attente." : `${open.length} ticket${open.length > 1 ? "s" : ""} en attente.`}
      </p>
      <div className="mt-6 grid gap-4">
        {[...open, ...done].map((ticket) => {
          const reply = `Bonjour ${ticket.name}, ici Nopégali Boulevard${ticket.code ? ` pour votre ticket ${ticket.code}` : ""}.`;
          return (
            <article key={ticket.id} className={`card ${ticket.status === "DONE" ? "opacity-70" : ""}`}>
              <p className="kicker">
                {ticket.code ?? "Message"} · {statusLabel(ticket.status)}
              </p>
              <h2 className="font-serif mt-1 text-2xl">{ticket.name}</h2>
              <p className="text-sm text-muted">
                {[formatDateTime(ticket.createdAt), ticket.phone, ticket.email].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-3 whitespace-pre-line break-words">{ticket.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <WhatsAppButton href={whatsappLink(ticket.phone, reply)}>Répondre sur WhatsApp</WhatsAppButton>
                {ticket.email ? (
                  <a
                    className="btn btn-ghost"
                    href={`mailto:${ticket.email}?subject=${encodeURIComponent(`Nopégali ${ticket.code ?? ""}`.trim())}`}
                  >
                    Répondre par e-mail
                  </a>
                ) : null}
                <TicketStatusButton id={ticket.id} done={ticket.status === "DONE"} />
              </div>
            </article>
          );
        })}
      </div>

      <h2 className="font-serif mt-10 text-3xl">Demandes d&apos;événement</h2>
      <div className="mt-4 grid gap-4">
        {quotes.length === 0 ? <p className="text-muted">Aucune demande.</p> : null}
        {quotes.map((quote) => (
          <article key={quote.id} className="card">
            <h3 className="font-serif text-2xl">
              {quote.eventType} · {quote.guests} pers.
            </h3>
            <p className="text-sm text-muted">
              {[quote.name, quote.date, quote.phone, quote.email].filter(Boolean).join(" · ")}
            </p>
            {[quote.budgetNote, quote.menuWish, quote.needs].filter(Boolean).map((note, index) => (
              <p key={index} className="mt-2">
                {note}
              </p>
            ))}
            <div className="mt-4">
              <WhatsAppButton
                href={whatsappLink(quote.phone, `Bonjour ${quote.name}, ici Nopégali Boulevard pour votre demande d'événement.`)}
              >
                Répondre sur WhatsApp
              </WhatsAppButton>
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
