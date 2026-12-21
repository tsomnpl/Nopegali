import { StaffShell } from "@/components/StaffShell";
import { savePageAction } from "@/actions/admin";
import { prisma } from "@/lib/db";

export default async function AdminContentPage() {
  const [pages, messages, quotes] = await Promise.all([
    prisma.pageContent.findMany(),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.eventQuote.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Contenus</h1>
      <div className="mt-6 grid gap-4">
        {pages.map((page) => (
          <form key={page.id} action={savePageAction} className="card grid gap-3">
            <input type="hidden" name="slug" value={page.slug} />
            <input className="input" name="title" defaultValue={page.title} />
            <textarea className="textarea" name="body" defaultValue={page.body} />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="published" defaultChecked={page.published} /> Publié
            </label>
            <button className="btn" type="submit">
              Enregistrer
            </button>
          </form>
        ))}
      </div>
      <h2 className="font-serif mt-10 text-3xl">Messages</h2>
      <div className="mt-4 grid gap-3">
        {messages.map((message) => (
          <article key={message.id} className="card">
            <p>
              {message.name} · {message.phone}
            </p>
            <p className="text-muted">{message.message}</p>
          </article>
        ))}
      </div>
      <h2 className="font-serif mt-10 text-3xl">Devis événements</h2>
      <div className="mt-4 grid gap-3">
        {quotes.map((quote) => (
          <article key={quote.id} className="card">
            {quote.eventType} · {quote.name} · {quote.guests} pers. · {quote.date}
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
