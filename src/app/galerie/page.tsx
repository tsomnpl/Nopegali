import { PageHero } from "@/components/PageHero";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";

const expectedByTitle: Record<string, string> = {
  "Salle classique": "Vue large de la salle classique ou du maquis, tables dressées.",
  "Salle VIP climatisée": "Vue de la salle VIP, ambiance et mobilier réels du restaurant.",
  "Façade Boulevard": "Façade officielle au 173, Boulevard du 13-Janvier.",
};

export default async function GalleryPage() {
  const items = await prisma.galleryItem.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <PublicShell>
      <PageHero
        kicker="Images"
        title="Galerie"
        lede="Aucune photographie de plat n'est inventée. Les visuels officiels seront publiés après validation."
        tone="chocolate"
      />
      <div className="container-page grid gap-5 py-12 md:grid-cols-2">
        {items.map((item, index) => (
          <article key={item.id} className={index === 0 ? "md:col-span-2" : ""}>
            <PhotoSlot
              frame={index === 0 ? "hero" : "wide"}
              src={item.published ? item.imageUrl : null}
              alt={item.title}
              expect={item.title}
              note={expectedByTitle[item.title] ?? item.caption ?? "Photographie officielle à fournir par le restaurant."}
            />
            <div className="mt-3">
              <p className="kicker">{item.kind}</p>
              <h2 className="font-serif mt-1 text-3xl">{item.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {item.published ? item.caption : "En attente de photo officielle"}
              </p>
            </div>
          </article>
        ))}
        <article>
          <PhotoSlot
            frame="wide"
            expect="Plat togolais officiel"
            note="Photographie d'un plat réel de la carte, fournie par le restaurant."
          />
          <p className="kicker mt-3">Cuisine</p>
          <h2 className="font-serif mt-1 text-3xl">Assiette togolaise</h2>
        </article>
        <article>
          <PhotoSlot
            frame="wide"
            expect="Plat d'inspiration européenne"
            note="Photographie d'un plat européen réellement servi, fournie par le restaurant."
          />
          <p className="kicker mt-3">Cuisine</p>
          <h2 className="font-serif mt-1 text-3xl">Assiette d&apos;ailleurs</h2>
        </article>
      </div>
    </PublicShell>
  );
}
