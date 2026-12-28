import { StaffShell } from "@/components/StaffShell";
import { saveGalleryItemAction, savePageAction } from "@/actions/admin";
import { prisma } from "@/lib/db";
import { requireStaffPage } from "@/lib/session";

export default async function AdminContentPage() {
  await requireStaffPage("/admin/contenus");
  const [pages, messages, quotes, gallery] = await Promise.all([
    prisma.pageContent.findMany(),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.eventQuote.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } }),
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
      <h2 className="font-serif mt-10 text-3xl">Galerie</h2>
      <form action={saveGalleryItemAction} className="card mt-4 grid gap-3 md:grid-cols-2">
        <input className="input" name="title" placeholder="Titre" required />
        <input className="input" name="kind" placeholder="Type" defaultValue="DISH" />
        <input className="input md:col-span-2" name="imageUrl" placeholder="Chemin de la photographie officielle" />
        <input className="input md:col-span-2" name="caption" placeholder="Légende" />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="published" /> Publié
        </label>
        <button className="btn" type="submit">
          Ajouter une image
        </button>
      </form>
      <div className="mt-4 grid gap-4">
        {gallery.map((item) => (
          <form key={item.id} action={saveGalleryItemAction} className="card grid gap-3 md:grid-cols-2">
            <input type="hidden" name="id" value={item.id} />
            <input className="input" name="title" defaultValue={item.title} />
            <input className="input" name="kind" defaultValue={item.kind} />
            <input className="input md:col-span-2" name="imageUrl" defaultValue={item.imageUrl ?? ""} />
            <input className="input md:col-span-2" name="caption" defaultValue={item.caption ?? ""} />
            <input className="input" name="sortOrder" type="number" defaultValue={item.sortOrder} />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="published" defaultChecked={item.published} /> Publié
            </label>
            <button className="btn md:col-span-2" type="submit">
              Enregistrer l&apos;image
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
