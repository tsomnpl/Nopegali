import Image from "next/image";
import Link from "next/link";
import { QuickOrderButton, type OrderableDish } from "@/components/DishOrderComposer";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import {
  formatPublishedPrices,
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

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string; filtre?: string; tri?: string }>;
}) {
  const params = await searchParams;
  const [categories, dishes, allPublishedDishes] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, dishes: { some: publicDishWhere } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.dish.findMany({
      where: {
        ...publicDishWhere,
        ...(params.categorie ? { category: { slug: params.categorie } } : {}),
        ...(params.q
          ? {
              OR: [{ name: { contains: params.q } }, { description: { contains: params.q } }],
            }
          : {}),
        ...(params.filtre === "vegetarien" ? { isVegetarian: true } : {}),
        ...(params.filtre === "epice" ? { isSpicy: true } : {}),
        ...(params.filtre === "sans-porc" ? { isPorkFree: true } : {}),
        ...(params.filtre === "populaire" ? { isPopular: true } : {}),
        ...(params.filtre === "nouveau" ? { isNew: true } : {}),
      },
      include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
      orderBy:
        params.tri === "prix"
          ? { priceCents: "asc" }
          : params.tri === "popularite"
            ? { isPopular: "desc" }
            : { sortOrder: "asc" },
    }),
    prisma.dish.findMany({
      where: publicDishWhere,
      include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  return (
    <PublicShell>
      <PageHero kicker="Menu numérique" title="La carte" lede={PORTION_NOTE} />
      <div className="container-page pb-20">
        <form className="menu-filters">
          <input className="input" name="q" placeholder="Rechercher un plat" defaultValue={params.q} />
          <select className="select" name="categorie" defaultValue={params.categorie ?? ""}>
            <option value="">Toutes les catégories</option>
            {categories
              .filter((category) => allPublishedDishes.some((dish) => dish.categoryId === category.id))
              .map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <select className="select" name="tri" defaultValue={params.tri ?? ""}>
            <option value="">Ordre de la carte</option>
            <option value="prix">Prix croissant</option>
          </select>
          <button className="btn" type="submit">
            Filtrer
          </button>
        </form>

        <div className="mt-12 grid gap-16">
          {categories
            .filter((category) => !params.categorie || category.slug === params.categorie)
            .map((category) => {
              const group = dishes.filter((dish) => dish.categoryId === category.id);
              if (!group.length) return null;
              const isSidesCategory = category.slug === "accompagnements";
              const complementaryDishes = allPublishedDishes
                .filter((entry) => entry.category.slug === pairingCategory(category.slug))
                .map(toOrderable);
              return (
                <section key={category.id}>
                  <div className="bowl-section-head">
                    <h2 className="font-serif text-4xl text-chocolate">{category.name}</h2>
                    {pairingCategory(category.slug) ? (
                      <span className="text-xs text-muted">
                        {isSidesCategory
                          ? "À associer librement avec la sauce de votre choix"
                          : "À déguster seul ou avec La pâte, le Riz ou le Foufou"}
                      </span>
                    ) : null}
                  </div>

                  <div className={`bowl-grid mt-8 ${isSidesCategory ? "bowl-grid--sides" : ""}`}>
                    {group.map((dish) => {
                      const photo = resolveDishPhoto(dish);
                      const orderable = toOrderable(dish);
                      return (
                        <article key={dish.id} className="bowl-card bowl-card--menu">
                          <Link href={`/menu/${dish.slug}`} className="bowl-card__link">
                            {photo ? (
                              <div className="bowl-card__media">
                                <Image
                                  src={photo}
                                  alt={dish.name}
                                  width={512}
                                  height={512}
                                  unoptimized
                                  className="bowl-card__img"
                                />
                              </div>
                            ) : null}
                            <strong className="bowl-card__name">{dish.name}</strong>
                            <span className="bowl-card__price">{formatPublishedPrices(dish)}</span>
                          </Link>
                          <div className="mt-3">
                            <QuickOrderButton
                              dish={orderable}
                              complementaryDishes={complementaryDishes}
                            />
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
        </div>

        {!dishes.length ? <p className="mt-8 text-muted">Aucun plat publié ne correspond à cette recherche.</p> : null}
      </div>
    </PublicShell>
  );
}
