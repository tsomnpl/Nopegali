import Link from "next/link";
import { AddToCartButton } from "./AddToCartButton";
import { PhotoSlot } from "./PhotoSlot";
import { formatFcfa } from "@/lib/format";

export function DishCard({
  dish,
  showCart = false,
}: {
  dish: {
    id: string;
    slug: string;
    name: string;
    description: string;
    priceCents: number | null;
    priceConfirmed: boolean;
    photoUrl: string | null;
    isVegetarian: boolean;
    isSpicy: boolean;
    isDailySpecial: boolean;
    category: { name: string };
  };
  showCart?: boolean;
}) {
  return (
    <article className="card-brand overflow-hidden p-0">
      <PhotoSlot
        frame="card"
        src={dish.photoUrl}
        alt={dish.name}
        expect={dish.name}
        note="Photo officielle du plat, cadrage rapproché, lumière chaude. Ne pas utiliser d'image générique."
      />
      <div className="p-5">
        <p className="kicker">{dish.category.name}</p>
        <h2 className="font-serif mt-2 text-3xl">
          <Link href={`/menu/${dish.slug}`}>{dish.name}</Link>
        </h2>
        <p className="mt-2 text-sm text-muted">{dish.description}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {dish.isVegetarian ? <span className="badge">Végétarien</span> : null}
          {dish.isSpicy ? <span className="badge">Épicé</span> : null}
          {dish.isDailySpecial ? <span className="badge">Plat du jour</span> : null}
        </div>
        <p className="mt-4">
          {formatFcfa(dish.priceCents)}
          {!dish.priceConfirmed ? " · prix non confirmé" : ""}
        </p>
        {showCart ? (
          <div className="mt-4">
            <AddToCartButton
              dishId={dish.id}
              slug={dish.slug}
              name={dish.name}
              priceCents={dish.priceCents}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
