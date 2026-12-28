import {
  HERO_IMAGE_PATH,
  PUBLISHED_DISH_PHOTOS,
  SHARING_IMAGE_PATH,
} from "../../prisma/published-menu";
import { formatFcfa } from "./format";

export const HERO_IMAGE = HERO_IMAGE_PATH;
export const SHARING_IMAGE = SHARING_IMAGE_PATH;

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

export function resolveDishPhoto(dish: { slug: string; photoUrl?: string | null }) {
  return dish.photoUrl || PUBLISHED_DISH_PHOTOS[dish.slug] || null;
}

export const DRINKS_CATEGORY = "boissons";

/** Catégorie proposée en complément. Une boisson ou une autre catégorie se commande seule. */
export function pairingCategory(categorySlug: string) {
  if (categorySlug === "accompagnements") return "sauces-et-plats";
  if (categorySlug === "sauces-et-plats") return "accompagnements";
  return null;
}

export function isDrinkItem(item: { dish: { category: { slug: string } } | null }) {
  return item.dish?.category.slug === DRINKS_CATEGORY;
}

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

export function lowestPublishedPrice(dish: {
  priceCents: number | null;
  variants?: PricedVariant[];
}) {
  const prices = publishedPrices(dish);
  if (!prices.length) return null;
  return Math.min(...prices);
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

export function cartLineKey(line: { dishId: string; variantId?: string | null; groupId?: string | null }) {
  return `${line.groupId ?? ""}:${line.dishId}:${line.variantId ?? ""}`;
}
