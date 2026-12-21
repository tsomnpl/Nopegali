import { DishCard } from "@/components/DishCard";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string; filtre?: string; tri?: string }>;
}) {
  const params = await searchParams;
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });

  const dishes = await prisma.dish.findMany({
    where: {
      isAvailable: true,
      ...(params.categorie ? { category: { slug: params.categorie } } : {}),
      ...(params.q
        ? {
            OR: [
              { name: { contains: params.q } },
              { description: { contains: params.q } },
            ],
          }
        : {}),
      ...(params.filtre === "vegetarien" ? { isVegetarian: true } : {}),
      ...(params.filtre === "epice" ? { isSpicy: true } : {}),
      ...(params.filtre === "sans-porc" ? { isPorkFree: true } : {}),
      ...(params.filtre === "populaire" ? { isPopular: true } : {}),
      ...(params.filtre === "nouveau" ? { isNew: true } : {}),
    },
    include: { category: true },
    orderBy:
      params.tri === "prix"
        ? { priceCents: "asc" }
        : params.tri === "popularite"
          ? { isPopular: "desc" }
          : { sortOrder: "asc" },
  });

  return (
    <PublicShell>
      <PageHero
        kicker="Menu numérique"
        title="La carte"
        lede="Catalogue administrable. Les prix de démonstration ne sont pas des tarifs officiels. Chaque plat attend sa photographie officielle."
      />
      <div className="container-page pb-16">
        <form className="card-brand grid gap-3 md:grid-cols-4">
          <input className="input" name="q" placeholder="Rechercher un plat" defaultValue={params.q} />
          <select className="select" name="categorie" defaultValue={params.categorie ?? ""}>
            <option value="">Toutes les catégories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
          <select className="select" name="filtre" defaultValue={params.filtre ?? ""}>
            <option value="">Tous les filtres</option>
            <option value="vegetarien">Végétarien</option>
            <option value="epice">Épicé</option>
            <option value="sans-porc">Sans porc</option>
            <option value="populaire">Populaires</option>
            <option value="nouveau">Nouveautés</option>
          </select>
          <select className="select" name="tri" defaultValue={params.tri ?? ""}>
            <option value="">Tri par défaut</option>
            <option value="prix">Prix croissant</option>
            <option value="popularite">Popularité</option>
          </select>
          <button className="btn md:col-span-4" type="submit">
            Filtrer
          </button>
        </form>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {dishes.map((dish) => (
            <DishCard key={dish.id} dish={dish} showCart />
          ))}
        </div>
      </div>
    </PublicShell>
  );
}
