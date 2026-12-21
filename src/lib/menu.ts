import { formatFcfa } from "./format";

export const HERO_IMAGE = "/photos/hero-nopegali.jpg";

export const PORTION_NOTE =
  "Les montants affichés sont ceux transcrits depuis la publication TikTok du restaurant. La correspondance entre chaque tarif et une portion doit encore être confirmée par l'établissement.";

export const publicDishWhere = {
  isAvailable: true,
  priceConfirmed: true,
} as const;

export type PricedVariant = {
  id?: string;
  name: string;
  priceCents: number | null;
};

export function publishedPrices(dish: {
  priceCents: number | null;
  variants?: PricedVariant[];
}) {
  const fromVariants = (dish.variants ?? [])
    .map((variant) => variant.priceCents)
    .filter((price): price is number => price != null);
  if (fromVariants.length) return fromVariants;
  return dish.priceCents == null ? [] : [dish.priceCents];
}

export function formatPublishedPrices(dish: {
  priceCents: number | null;
  variants?: PricedVariant[];
}) {
  const prices = publishedPrices(dish);
  if (!prices.length) return "Prix à confirmer";
  return prices.map((price) => formatFcfa(price)).join(" / ");
}

export function parsePriceList(raw: string) {
  return raw
    .split(/[\/,;|]/)
    .map((part) => part.replace(/[^\d]/g, ""))
    .filter(Boolean)
    .map((part) => Number(part))
    .filter((amount) => Number.isFinite(amount) && amount > 0);
}

export function cartLineKey(line: { dishId: string; variantId?: string | null }) {
  return `${line.dishId}:${line.variantId ?? ""}`;
}
