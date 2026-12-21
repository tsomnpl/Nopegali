"use client";

import { useCart } from "./CartProvider";

export function AddToCartButton({
  dishId,
  slug,
  name,
  priceCents,
  disabled,
}: {
  dishId: string;
  slug: string;
  name: string;
  priceCents: number | null;
  disabled?: boolean;
}) {
  const cart = useCart();
  if (priceCents == null) {
    return <p className="text-sm text-muted">Prix à confirmer — commande indisponible.</p>;
  }
  return (
    <button
      className="btn"
      disabled={disabled}
      onClick={() => cart.add({ dishId, slug, name, priceCents })}
      type="button"
    >
      Ajouter au panier
    </button>
  );
}
