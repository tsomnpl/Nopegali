/** Menu transcrit depuis la publication TikTok du restaurant.
 * Les montants sont les tarifs publiés. Leur correspondance avec une portion
 * n'est pas établie et doit être confirmée par le restaurant.
 */
export const PUBLISHED_MENU_NOTE =
  "Tarifs transcrits depuis la publication TikTok du restaurant. La correspondance entre chaque montant et une portion reste à confirmer.";

export const HERO_IMAGE_PATH = "/photos/hero-nopegali.jpg";

export type PublishedDish = {
  slug: string;
  name: string;
  categorySlug: "accompagnements" | "sauces-et-plats";
  pricesFcfa: number[];
  sortOrder: number;
};

export const PUBLISHED_CATEGORIES = [
  { slug: "accompagnements", name: "Accompagnements", sortOrder: 1 },
  { slug: "sauces-et-plats", name: "Sauces et plats", sortOrder: 2 },
] as const;

export const PUBLISHED_DISHES: PublishedDish[] = [
  { slug: "la-pate", name: "La pâte", categorySlug: "accompagnements", pricesFcfa: [500, 1000], sortOrder: 1 },
  { slug: "riz", name: "Riz", categorySlug: "accompagnements", pricesFcfa: [500, 1000], sortOrder: 2 },
  { slug: "foufou", name: "Foufou", categorySlug: "accompagnements", pricesFcfa: [500, 1000], sortOrder: 3 },
  { slug: "arachide", name: "Arachide", categorySlug: "sauces-et-plats", pricesFcfa: [1000, 1500, 2000], sortOrder: 4 },
  { slug: "mouton", name: "Mouton", categorySlug: "sauces-et-plats", pricesFcfa: [1000, 1500, 2000], sortOrder: 5 },
  { slug: "ademe", name: "Ademe", categorySlug: "sauces-et-plats", pricesFcfa: [1000, 1500, 2000], sortOrder: 6 },
  { slug: "gboma", name: "Gboma", categorySlug: "sauces-et-plats", pricesFcfa: [1000, 1500, 2000], sortOrder: 7 },
  { slug: "fetri", name: "Fètri", categorySlug: "sauces-et-plats", pricesFcfa: [1000, 1500, 2000], sortOrder: 8 },
  { slug: "poisson-fume", name: "Poisson fumé", categorySlug: "sauces-et-plats", pricesFcfa: [1000, 1500, 2000], sortOrder: 9 },
  { slug: "poisson-frais", name: "Poisson frais", categorySlug: "sauces-et-plats", pricesFcfa: [3000, 3500, 4000], sortOrder: 10 },
  { slug: "poulets", name: "Poulets", categorySlug: "sauces-et-plats", pricesFcfa: [1500, 2000], sortOrder: 11 },
  { slug: "pates-de-boeuf", name: "Pâtes de bœuf", categorySlug: "sauces-et-plats", pricesFcfa: [1500, 2000], sortOrder: 12 },
];

export function fcfaToCents(amount: number) {
  return Math.round(amount * 100);
}

export function tariffName(amountFcfa: number) {
  return `Tarif ${amountFcfa.toLocaleString("fr-FR")} FCFA`;
}
