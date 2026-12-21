import { prisma } from "./db";
import { formatFcfa } from "./format";
import { formatPublishedPrices, PORTION_NOTE, publicDishWhere } from "./menu";
import { callRodiumChat, getRodiumConfig } from "./rodium";
import { getSettings } from "./settings";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

async function publishedDishes() {
  return prisma.dish.findMany({
    where: publicDishWhere,
    include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
    orderBy: { sortOrder: "asc" },
  });
}

async function answerFromCatalog(question: string) {
  const q = normalize(question);
  const settings = await getSettings();
  const dishes = await publishedDishes();
  const budgetMatch = q.match(/(\d[\d\s]{2,})\s*(fcfa|f)?/);

  if (q.includes("reserv") || q.includes("table")) {
    return {
      text: "Je peux vous orienter vers le formulaire de réservation. Indiquez la date, l'heure, le nombre de personnes et l'espace souhaité. La demande reste en attente jusqu'à confirmation par l'équipe. Je ne peux pas confirmer une réservation moi-même.",
      links: [{ href: "/reservation", label: "Ouvrir la réservation" }],
    };
  }

  if (q.includes("command") || q.includes("panier")) {
    return {
      text: "Vous pouvez parcourir le menu, choisir un tarif publié et commander sans créer de compte. La correspondance entre un tarif et une portion doit encore être confirmée par le restaurant.",
      links: [
        { href: "/menu", label: "Voir le menu" },
        { href: "/panier", label: "Voir le panier" },
      ],
    };
  }

  if (q.includes("horaire") || q.includes("ouvert") || q.includes("adresse") || q.includes("contact") || q.includes("ou se trouve") || q.includes("localisation")) {
    const hours = settings.hoursVerified
      ? "Les horaires confirmés sont disponibles sur la page contact."
      : "Les horaires ne sont pas encore confirmés par le restaurant.";
    const phones = settings.phonesVerified
      ? settings.phones.join(", ")
      : `${settings.phones.join(", ") || "à confirmer"} (téléphones à confirmer)`;
    return {
      text: `${settings.name} — ${settings.address}, ${settings.district ?? ""} ${settings.city}. ${hours} Téléphones : ${phones}.`,
      links: [{ href: "/contact", label: "Contact et localisation" }],
    };
  }

  if (budgetMatch && (q.includes("fcfa") || q.includes("budget") || q.includes("manger") || q.includes("j'ai") || q.includes("jai"))) {
    const budget = Number(budgetMatch[1].replace(/\s/g, "")) * 100;
    const options = dishes
      .filter((dish) => dish.variants.some((variant) => (variant.priceCents ?? Infinity) <= budget) || (dish.priceCents ?? Infinity) <= budget)
      .slice(0, 6);
    if (!options.length) {
      return {
        text: "Aucun plat publié n'entre dans ce budget avec les tarifs actuellement enregistrés.",
        links: [{ href: "/menu", label: "Voir le menu" }],
      };
    }
    return {
      text: `Avec les tarifs publiés, voici des options qui ont au moins un montant dans votre budget : ${options
        .map((dish) => `${dish.name} (${formatPublishedPrices(dish)})`)
        .join(", ")}. ${PORTION_NOTE}`,
      links: [{ href: "/menu", label: "Voir le menu" }],
    };
  }

  if (q.includes("vegetar") || q.includes("epice") || q.includes("porc") || q.includes("allerg")) {
    return {
      text: "Les informations végétariennes, épicées, sans porc et les allergènes ne sont affichées que lorsqu'elles ont été validées par le restaurant. Pour la carte actuelle, ces mentions ne sont pas encore confirmées. Contactez l'équipe en cas d'allergie.",
      links: [
        { href: "/menu", label: "Voir le menu" },
        { href: "/contact", label: "Contacter le restaurant" },
      ],
    };
  }

  const named = dishes.find(
    (dish) =>
      q.includes(normalize(dish.name)) ||
      normalize(dish.name)
        .split(" ")
        .some((part) => part.length > 3 && q.includes(part)),
  );
  if (named) {
    return {
      text: `${named.name} (${named.category.name}). Tarifs publiés : ${formatPublishedPrices(named)}. ${
        named.description ? named.description : "Aucune description officielle n'est encore enregistrée."
      } Composition : ${named.composition ?? "non renseignée"}. Allergènes : ${
        named.allergensVerified ? named.allergensJson : "non validés par le restaurant"
      }. ${PORTION_NOTE}`,
      links: [{ href: `/menu/${named.slug}`, label: "Voir le plat" }],
    };
  }

  if (q.includes("menu") || q.includes("carte") || q.includes("prix") || q.includes("special") || q.includes("plat") || q.includes("sauce") || q.includes("accompagnement")) {
    return {
      text: dishes.length
        ? `Carte publiée : ${dishes.map((dish) => `${dish.name} (${formatPublishedPrices(dish)})`).join(", ")}. ${PORTION_NOTE}`
        : "Aucun plat n'est encore publié avec un tarif confirmé.",
      links: [{ href: "/menu", label: "Voir le menu" }],
    };
  }

  if (q.includes("promo")) {
    const promos = await prisma.promoCode.findMany({ where: { isActive: true } });
    return {
      text: promos.length
        ? `Promotions actives : ${promos.map((promo) => promo.code).join(", ")}.`
        : "Aucune promotion active n'est enregistrée pour le moment.",
      links: [{ href: "/menu", label: "Voir le menu" }],
    };
  }

  if (q.includes("humain") || q.includes("personnel") || q.includes("parler") || q.includes("equipe")) {
    return {
      text: "Je vous oriente vers l'équipe du restaurant. Je ne confirme ni disponibilité, ni réservation, ni information absente du catalogue.",
      links: [{ href: "/contact", label: "Contacter le restaurant" }],
    };
  }

  if (q.includes("livraison") || q.includes("service") || q.includes("vip") || q.includes("salle")) {
    return {
      text: `Services enregistrés : sur place ${settings.dineInEnabled ? "oui" : "non"}, retrait ${settings.pickupEnabled ? "oui" : "non"}, livraison ${settings.deliveryEnabled ? "oui" : "non"}. ${settings.deliveryNotes ?? ""} Les espaces classique et VIP sont mentionnés dans les recherches et restent à valider par le restaurant.`,
      links: [
        { href: "/reservation", label: "Réserver" },
        { href: "/contact", label: "Contact" },
      ],
    };
  }

  return {
    text: `Je peux présenter la carte publiée, les tarifs enregistrés, la réservation et les coordonnées. ${
      dishes.length ? `Plats publiés : ${dishes.map((dish) => dish.name).join(", ")}.` : "La carte publiée est encore vide."
    } Je n'invente ni prix, ni plat, ni ingrédient, ni allergène, ni horaire, ni disponibilité. Si une information manque, contactez le restaurant.`,
    links: [
      { href: "/menu", label: "Menu" },
      { href: "/reservation", label: "Réserver" },
      { href: "/contact", label: "Parler à l'équipe" },
    ],
  };
}

export async function answerAssistant(question: string) {
  const local = await answerFromCatalog(question);
  if (!getRodiumConfig().configured) {
    return local;
  }

  const settings = await getSettings();
  const dishes = await publishedDishes();
  const catalog = dishes
    .map((dish) => {
      const description = dish.description || "description non fournie";
      return `- ${dish.name} | ${dish.category.name} | ${formatPublishedPrices(dish)} | ${description} | composition: ${dish.composition ?? "non renseignée"} | allergènes: ${dish.allergensVerified ? dish.allergensJson : "non validés"}`;
    })
    .join("\n");

  const rodium = await callRodiumChat([
    {
      role: "system",
      content: [
        "Tu es l'assistant du restaurant Nopégali à Lomé.",
        "Réponds en français, de façon courte et utile.",
        "Utilise uniquement les données fournies. N'invente ni prix, ni plat, ni ingrédient, ni allergène, ni horaire, ni disponibilité, ni réservation confirmée.",
        "N'associe pas un tarif à une taille ou une portion : cette correspondance n'est pas confirmée.",
        "Si une information manque, dis-le clairement et propose de contacter le restaurant.",
        "N'envoie et ne demande pas de données personnelles inutiles.",
        `Restaurant : ${settings.name}, ${settings.address}, ${settings.district ?? ""}, ${settings.city}.`,
        `Horaires confirmés : ${settings.hoursVerified ? "oui" : "non"}. Note : ${settings.hoursNote ?? "non renseignée"}.`,
        `Téléphones confirmés : ${settings.phonesVerified ? "oui" : "non"}.`,
        PORTION_NOTE,
        "Catalogue publié :",
        catalog || "Aucun plat publié.",
        `Réponse locale de secours déjà calculée : ${local.text}`,
      ].join("\n"),
    },
    { role: "user", content: question },
  ]);

  if (!rodium.ok) {
    return local;
  }

  return {
    text: rodium.content,
    links: local.links,
  };
}

export function assistantPriceHint(cents: number | null) {
  return formatFcfa(cents);
}
