import { StaffShell } from "@/components/StaffShell";
import { saveCategoryAction, saveDishAction } from "@/actions/admin";
import { prisma } from "@/lib/db";
import { formatPublishedPrices } from "@/lib/menu";
import { requireStaffPage } from "@/lib/session";

function priceField(dish: { priceCents: number | null; variants: { priceCents: number | null }[] }) {
  const prices = dish.variants
    .map((variant) => variant.priceCents)
    .filter((price): price is number => price != null)
    .map((price) => Math.round(price / 100));
  if (prices.length) return prices.join(" / ");
  return dish.priceCents != null ? String(Math.round(dish.priceCents / 100)) : "";
}

export default async function AdminMenuPage() {
  await requireStaffPage("/admin/menu");
  const [dishes, categories] = await Promise.all([
    prisma.dish.findMany({
      include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Gestion du menu</h1>
      <p className="mt-3 text-muted">
        Saisissez un ou plusieurs tarifs séparés par une barre, par exemple 1000 / 1500 / 2000. Ne nommez pas une portion tant que le restaurant ne l&apos;a pas confirmée.
      </p>

      <form action={saveCategoryAction} className="card mt-6 grid gap-3 md:grid-cols-4">
        <input className="input" name="name" placeholder="Nom de catégorie" required />
        <input className="input" name="slug" placeholder="slug" required />
        <input className="input" name="sortOrder" type="number" placeholder="Ordre" defaultValue={categories.length + 1} />
        <button className="btn" type="submit">
          Ajouter la catégorie
        </button>
      </form>

      <form action={saveDishAction} className="card mt-6 grid gap-3 md:grid-cols-2">
        <input type="hidden" name="id" value="" />
        <input className="input" name="name" placeholder="Nom du plat" required />
        <input className="input" name="slug" placeholder="slug" required />
        <select className="select" name="categoryId" required>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <input className="input" name="price" placeholder="Tarifs FCFA, ex. 1000 / 1500" />
        <input className="input md:col-span-2" name="photoUrl" placeholder="Chemin ou URL de la photo officielle" />
        <textarea className="textarea md:col-span-2" name="description" placeholder="Description validée, si disponible" />
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isAvailable" defaultChecked /> Disponible
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="priceConfirmed" /> Prix confirmé
        </label>
        <button className="btn md:col-span-2" type="submit">
          Ajouter le plat
        </button>
      </form>

      <div className="mt-8 grid gap-4">
        {dishes.map((dish) => (
          <form key={dish.id} action={saveDishAction} className="card grid gap-3 md:grid-cols-2">
            <input type="hidden" name="id" value={dish.id} />
            <input className="input" name="name" defaultValue={dish.name} />
            <input className="input" name="slug" defaultValue={dish.slug} />
            <select className="select" name="categoryId" defaultValue={dish.categoryId}>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <input className="input" name="price" defaultValue={priceField(dish)} />
            <input className="input md:col-span-2" name="photoUrl" defaultValue={dish.photoUrl ?? ""} placeholder="Photo officielle" />
            <textarea className="textarea md:col-span-2" name="description" defaultValue={dish.description} />
            <input className="input md:col-span-2" name="composition" defaultValue={dish.composition ?? ""} placeholder="Composition" />
            <input className="input md:col-span-2" name="allergens" placeholder="Allergènes, séparés par des virgules" />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isAvailable" defaultChecked={dish.isAvailable} /> Disponible
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="priceConfirmed" defaultChecked={dish.priceConfirmed} /> Prix confirmé
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isPopular" defaultChecked={dish.isPopular} /> Populaire
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isDailySpecial" defaultChecked={dish.isDailySpecial} /> Plat du jour
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="isVegetarian" defaultChecked={dish.isVegetarian} /> Végétarien
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="allergensVerified" defaultChecked={dish.allergensVerified} /> Allergènes validés
            </label>
            <p className="text-sm text-muted md:col-span-2">
              Affichage actuel : {formatPublishedPrices(dish)}
              {!dish.priceConfirmed ? " · non confirmé" : ""}
              {!dish.isAvailable ? " · masqué du menu public" : ""}
            </p>
            <button className="btn md:col-span-2" type="submit">
              Enregistrer
            </button>
          </form>
        ))}
      </div>
    </StaffShell>
  );
}
