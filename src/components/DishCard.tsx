import Link from "next/link";
import { AddToCartButton } from "./AddToCartButton";
import { PhotoSlot } from "./PhotoSlot";
import { formatPublishedPrices } from "@/lib/menu";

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
    variants?: { id: string; name: string; priceCents: number | null }[];
  };
  showCart?: boolean;
}) {
  return (
    <article className="menu-card">
      <PhotoSlot frame="card" src={dish.photoUrl} alt={dish.name} expect={dish.name} />
      <div className="menu-card__body">
        <div className="menu-card__row">
          <div>
            <h2 className="font-serif text-3xl">
              <Link href={`/menu/${dish.slug}`}>{dish.name}</Link>
            </h2>
            <p className="menu-card__price">{formatPublishedPrices(dish)}</p>
          </div>
        </div>
        {dish.description ? <p className="mt-2 text-sm text-muted">{dish.description}</p> : null}
        <div className="mt-2 flex flex-wrap gap-2">
          {dish.isVegetarian ? <span className="badge">Végétarien</span> : null}
          {dish.isSpicy ? <span className="badge">Épicé</span> : null}
          {dish.isDailySpecial ? <span className="badge">Plat du jour</span> : null}
        </div>
        {showCart ? (
          <div className="mt-4">
            <AddToCartButton
              dishId={dish.id}
              slug={dish.slug}
              name={dish.name}
              priceCents={dish.priceCents}
              variants={dish.variants}
            />
          </div>
        ) : null}
      </div>
    </article>
  );
}
