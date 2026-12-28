import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DishDetailHero, type OrderableDish } from "@/components/DishOrderComposer";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatFcfa, parseJson } from "@/lib/format";
import {
  formatPublishedPrices,
  lowestPublishedPrice,
  pairingCategory,
  PORTION_NOTE,
  publicDishWhere,
  resolveDishPhoto,
} from "@/lib/menu";

function toOrderable(dish: {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number | null;
  photoUrl: string | null;
  category: { slug: string; name: string };
  variants: Array<{ id: string; name: string; priceCents: number | null }>;
}): OrderableDish {
  return {
    id: dish.id,
    slug: dish.slug,
    name: dish.name,
    description: dish.description,
    priceCents: dish.priceCents,
    photoUrl: resolveDishPhoto(dish),
    categorySlug: dish.category.slug,
    categoryName: dish.category.name,
    variants: dish.variants,
  };
}

export default async function DishPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const [dish, allDishes] = await Promise.all([
    prisma.dish.findUnique({
      where: { slug },
      include: { category: true, variants: { orderBy: { priceCents: "asc" } }, extras: true },
    }),
    prisma.dish.findMany({
      where: publicDishWhere,
      include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  if (!dish || !dish.isAvailable || !dish.priceConfirmed) notFound();

  const allergens = parseJson<string[]>(dish.allergensJson, []);
  const dishPhoto = resolveDishPhoto(dish);
  const isAccompagnement = dish.category.slug === "accompagnements";

  const complementaryDishes = allDishes
    .filter((entry) => entry.category.slug === pairingCategory(dish.category.slug))
    .map(toOrderable);

  // "Vous aimerez aussi." — priorise d'autres plats de la même catégorie puis complète avec d'autres classiques
  const sameCategory = allDishes.filter(
    (entry) => entry.id !== dish.id && entry.category.slug === dish.category.slug,
  );
  const otherCategory = allDishes.filter(
    (entry) => entry.id !== dish.id && entry.category.slug !== dish.category.slug,
  );
  const suggestedDishes = [...sameCategory.slice(0, 2), ...otherCategory.slice(0, 2)].slice(0, 3);

  return (
    <PublicShell>
      <div className="bg-white">
        {/* Breadcrumb */}
        <div className="container-page pt-8 pb-4">
          <nav className="dish-breadcrumb" aria-label="Fil d'Ariane">
            <Link href="/">Accueil</Link>
            <span>/</span>
            <Link href="/menu">Menu</Link>
            <span>/</span>
            <Link href={`/menu?categorie=${dish.category.slug}`}>{dish.category.name}</Link>
            <span>/</span>
            <span className="text-chocolate font-medium">{dish.name}</span>
          </nav>
        </div>

        {/* 1. Dish Detail Hero with floating circular gold price badge & interactive pairing order flow */}
        <section className="container-page pb-16 pt-4 md:pb-24">
          <DishDetailHero
            dish={toOrderable(dish)}
            complementaryDishes={complementaryDishes}
            portionNote={PORTION_NOTE}
          />
        </section>

        {/* 2. "À propos de ce plat" hairline-separated details band */}
        <section className="border-t border-line bg-white section-pad">
          <div className="container-page dish-details-grid">
            <div>
              <h2 className="display text-4xl md:text-5xl">
                À propos de
                <br />
                ce plat
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-muted">
                {dish.description || PORTION_NOTE}
              </p>
              {dishPhoto ? (
                <div className="mt-8 flex justify-start">
                  <Image
                    src={dishPhoto}
                    alt={dish.name}
                    width={240}
                    height={240}
                    unoptimized
                    className="h-52 w-52 rounded-full object-contain [mix-blend-mode:multiply]"
                  />
                </div>
              ) : null}
            </div>

            <div className="dish-spec-list">
              <div className="dish-spec-row">
                <span className="dish-spec-row__key">Catégorie</span>
                <span className="dish-spec-row__val">{dish.category.name}</span>
              </div>
              <div className="dish-spec-row">
                <span className="dish-spec-row__key">Tarifs publiés</span>
                <span className="dish-spec-row__val">{formatPublishedPrices(dish)}</span>
              </div>
              {complementaryDishes.length ? (
                <div className="dish-spec-row">
                  <span className="dish-spec-row__key">Accompagnement / Sauce</span>
                  <span className="dish-spec-row__val">
                    {isAccompagnement
                      ? "Peut être commandé seul ou associé à l'une de nos sauces et plats."
                      : "Peut être commandé seul ou associé à La pâte, au Riz ou au Foufou."}
                  </span>
                </div>
              ) : null}
              <div className="dish-spec-row">
                <span className="dish-spec-row__key">Composition</span>
                <span className="dish-spec-row__val">
                  {dish.composition || "Non renseignée par le restaurant."}
                </span>
              </div>
              <div className="dish-spec-row">
                <span className="dish-spec-row__key">Allergènes</span>
                <span className="dish-spec-row__val">
                  {dish.allergensVerified
                    ? allergens.join(", ") || "Aucun allergène déclaré."
                    : "Non validés. Contactez le restaurant en cas d'allergie."}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. "Vous aimerez aussi." bottom recommendations row */}
        <section className="border-t border-line bg-white section-pad">
          <div className="container-page">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="display text-4xl md:text-5xl">
                Vous aimerez <span className="text-accent">aussi.</span>
              </h2>
              <Link href="/menu" className="btn btn-outline-dark">
                Tout le menu
              </Link>
            </div>

            <div className="related-dishes-grid mt-12">
              {suggestedDishes.map((entry) => {
                const entryPhoto = resolveDishPhoto(entry);
                const minPrice = lowestPublishedPrice(entry);
                return (
                  <Link key={entry.id} href={`/menu/${entry.slug}`} className="related-dish-item">
                    <div className="related-dish-item__media">
                      {entryPhoto ? (
                        <Image
                          src={entryPhoto}
                          alt={entry.name}
                          width={240}
                          height={240}
                          unoptimized
                          className="related-dish-item__img"
                        />
                      ) : null}
                      {minPrice != null ? (
                        <span className="price-badge-circle price-badge-circle--sm">
                          {formatFcfa(minPrice)}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <p className="font-serif text-3xl text-chocolate transition-colors group-hover:text-brown">
                        {entry.name}
                      </p>
                      <p className="mt-1 text-xs text-muted">{entry.category.name}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}
