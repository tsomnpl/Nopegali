import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/AddToCartButton";
import { PageHero } from "@/components/PageHero";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatFcfa, parseJson } from "@/lib/format";

export default async function DishPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const dish = await prisma.dish.findUnique({
    where: { slug },
    include: { category: true, variants: true, extras: true },
  });
  if (!dish) notFound();
  const allergens = parseJson<string[]>(dish.allergensJson, []);

  return (
    <PublicShell>
      <PageHero kicker={dish.category.name} title={dish.name} lede={dish.description} />
      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[1.05fr_0.95fr]">
        <PhotoSlot
          frame="portrait"
          src={dish.photoUrl}
          alt={dish.name}
          expect={dish.name}
          note="Photographie officielle du plat, fournie par le restaurant."
        />
        <div>
          <p className="text-xl">
            {formatFcfa(dish.priceCents)}
            {!dish.priceConfirmed ? " · prix non confirmé" : ""}
          </p>
          <div className="mt-6 grid gap-4">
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
              disabled={!dish.isAvailable}
            />
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
