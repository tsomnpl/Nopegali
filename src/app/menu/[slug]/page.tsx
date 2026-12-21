import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { PageHero } from "@/components/PageHero";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { parseJson } from "@/lib/format";
import { formatPublishedPrices, PORTION_NOTE } from "@/lib/menu";

export default async function DishPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dish = await prisma.dish.findUnique({
    where: { slug },
    include: { category: true, variants: { orderBy: { priceCents: "asc" } }, extras: true },
  });
  if (!dish || !dish.isAvailable || !dish.priceConfirmed) notFound();
  const allergens = parseJson<string[]>(dish.allergensJson, []);

  return (
    <PublicShell>
      <PageHero
        kicker={dish.category.name}
        title={dish.name}
        lede={dish.description || PORTION_NOTE}
      />
      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[1.05fr_0.95fr]">
        <PhotoSlot frame="portrait" src={dish.photoUrl} alt={dish.name} expect={dish.name} />
        <div>
          <p className="font-serif text-4xl">{formatPublishedPrices(dish)}</p>
          <p className="lede mt-4">{PORTION_NOTE}</p>
          <div className="mt-6 grid gap-4">
            <div className="card-brand">
              <p className="label">Description</p>
              <p>{dish.description || "Description officielle non encore fournie par le restaurant."}</p>
            </div>
            <div className="card-brand">
              <p className="label">Composition</p>
              <p>{dish.composition ?? "Non renseignée par le restaurant."}</p>
            </div>
            <div className="card-brand">
              <p className="label">Allergènes</p>
              <p>
                {dish.allergensVerified
                  ? allergens.join(", ") || "Aucun allergène déclaré."
                  : "Non validés. Contactez le restaurant en cas d'allergie."}
              </p>
            </div>
          </div>
          <div className="mt-8">
            <AddToCartButton
              dishId={dish.id}
              slug={dish.slug}
              name={dish.name}
              priceCents={dish.priceCents}
              variants={dish.variants}
              disabled={!dish.isAvailable}
            />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
