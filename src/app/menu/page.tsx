import { DishCard } from "@/components/DishCard";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { PORTION_NOTE, publicDishWhere } from "@/lib/menu";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string; filtre?: string; tri?: string }>;
}) {
  const params = await searchParams;
  const categories = await prisma.category.findMany({
    where: { isActive: true, dishes: { some: publicDishWhere } },
    orderBy: { sortOrder: "asc" },
  });

  const dishes = await prisma.dish.findMany({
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
  });

  return (
    <PublicShell>
      <PageHero kicker="Menu numérique" title="La carte" lede={PORTION_NOTE} />
      <div className="container-page pb-16">
        <form className="menu-filters">
          <input className="input" name="q" placeholder="Rechercher un plat" defaultValue={params.q} />
          <select className="select" name="categorie" defaultValue={params.categorie ?? ""}>
            <option value="">Toutes les catégories</option>
            {categories.map((category) => (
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

        <div className="menu-list mt-10">
          {categories
            .filter((category) => !params.categorie || category.slug === params.categorie)
            .map((category) => {
              const group = dishes.filter((dish) => dish.categoryId === category.id);
              if (!group.length) return null;
              return (
                <section key={category.id} className="menu-group">
                  <h2 className="font-serif text-4xl">{category.name}</h2>
                  {group.map((dish) => (
                    <DishCard key={dish.id} dish={dish} showCart />
                  ))}
                </section>
              );
            })}
        </div>
        {!dishes.length ? <p className="mt-8">Aucun plat publié ne correspond à cette recherche.</p> : null}
      </div>
    </PublicShell>
  );
}
