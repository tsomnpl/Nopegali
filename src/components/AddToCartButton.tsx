"use client";

import { useState } from "react";
import { formatFcfa } from "@/lib/format";
import { useCart } from "./CartProvider";

type VariantOption = {
  id: string;
  name: string;
  priceCents: number | null;
};

export function AddToCartButton({
  dishId,
  slug,
  name,
  priceCents,
  variants = [],
  disabled,
}: {
  dishId: string;
  slug: string;
  name: string;
  priceCents: number | null;
  variants?: VariantOption[];
  disabled?: boolean;
}) {
  const cart = useCart();
  const priced = variants.filter((variant) => variant.priceCents != null);
  const [variantId, setVariantId] = useState(priced[0]?.id ?? "");
  const selected = priced.find((variant) => variant.id === variantId) ?? priced[0];
  const resolvedPrice = selected?.priceCents ?? priceCents;

  if (resolvedPrice == null) {
    return <p className="text-sm text-muted">Prix à confirmer — commande indisponible.</p>;
  }

  return (
    <div className="menu-card__order">
      {priced.length > 1 ? (
        <label>
          <span className="label">Tarif publié</span>
          <select
            className="select"
            value={selected?.id ?? ""}
            onChange={(event) => setVariantId(event.target.value)}
          >
            {priced.map((variant) => (
              <option key={variant.id} value={variant.id}>
                {formatFcfa(variant.priceCents)}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <button
        className="btn btn-ghost"
        disabled={disabled}
        onClick={() =>
          cart.add({
            dishId,
            variantId: selected?.id,
            slug,
            name: selected ? `${name} · ${formatFcfa(selected.priceCents)}` : name,
            priceCents: resolvedPrice,
          })
        }
        type="button"
      >
        Ajouter au panier
      </button>
    </div>
  );
}
