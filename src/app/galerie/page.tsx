import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";

export default async function GalleryPage() {
  const items = await prisma.galleryItem.findMany({
    where: { published: true, imageUrl: { not: null } },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <PublicShell>
      <PageHero
        kicker="Images"
        title="Galerie"
        lede="Seules les photographies fournies et publiées apparaissent ici. Les images de salle, de façade et des autres plats seront ajoutées après réception."
        tone="chocolate"
      />
      <div className="container-page gallery-page py-12">
        {items.map((item, index) => (
          <article key={item.id} className={index === 0 ? "gallery-page__lead" : ""}>
            <figure className="gallery-editorial__item">
              <Image
                src={item.imageUrl ?? ""}
                alt={item.title}
                fill
                sizes="(max-width: 768px) 100vw, 80vw"
                className="object-cover"
                preload={index === 0}
              />
            </figure>
            <div className="mt-3">
              <p className="kicker">{item.kind}</p>
              <h2 className="font-serif mt-1 text-3xl">{item.title}</h2>
              {item.caption ? <p className="mt-1 text-sm text-muted">{item.caption}</p> : null}
            </div>
          </article>
        ))}
        {!items.length ? <p>Aucune photographie officielle n&apos;est encore publiée.</p> : null}
      </div>
    </PublicShell>
  );
}
