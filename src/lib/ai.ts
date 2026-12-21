import { prisma } from "./db";
import { formatFcfa } from "./format";
import { callRodiumChat, getRodiumConfig } from "./rodium";
import { getSettings } from "./settings";

function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

async function answerFromCatalog(question: string) {
  const q = normalize(question);
  const settings = await getSettings();
  const dishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    include: { category: true },
    orderBy: { name: "asc" },
  });

  const priced = dishes.filter((d) => d.priceCents != null);
  const budgetMatch = q.match(/(\d[\d\s]{2,})\s*(fcfa|f)?/);

  if (q.includes("reserv") || q.includes("table")) {
    return {
      text: "Je peux vous orienter vers le formulaire de réservation. Indiquez la date, l'heure, le nombre de personnes et l'espace souhaité (classique ou VIP). La demande reste en attente jusqu'à confirmation par l'équipe.",
      links: [{ href: "/reservation", label: "Ouvrir la réservation" }],
    };
  }

  if (q.includes("command") || q.includes("panier")) {
    return {
      text: "Vous pouvez parcourir le menu, ajouter des plats au panier et commander sans créer de compte. Les prix non confirmés par le restaurant restent signalés comme tels.",
      links: [
        { href: "/menu", label: "Voir le menu" },
        { href: "/panier", label: "Voir le panier" },
      ],
    };
  }

  if (q.includes("horaire") || q.includes("ouvert") || q.includes("adresse") || q.includes("contact")) {
    const hours = settings.hoursVerified
      ? "Les horaires confirmés sont disponibles sur la page contact."
      : "Les horaires ne sont pas encore confirmés par le restaurant.";
    return {
      text: `${settings.name} — ${settings.address}, ${settings.district ?? ""} ${settings.city}. ${hours} Téléphones publiés à titre provisoire : ${settings.phones.join(", ") || "à confirmer"}.`,
      links: [{ href: "/contact", label: "Contact et localisation" }],
    };
  }

  if (budgetMatch && (q.includes("fcfa") || q.includes("budget") || q.includes("manger") || q.includes("j'ai") || q.includes("jai"))) {
    const budget = Number(budgetMatch[1].replace(/\s/g, "")) * 100;
    if (!priced.length) {
      return {
        text: "Je ne peux pas recommander selon un budget tant que le restaurant n'a pas confirmé les prix.",
        links: [{ href: "/menu", label: "Consulter le menu" }],
      };
    }
    const options = priced
      .filter((d) => (d.priceCents ?? 0) <= budget)
      .slice(0, 5);
    if (!options.length) {
      return {
        text: `Aucun plat disponible n'entre dans ce budget avec les prix actuellement enregistrés${settings.demoMode ? " (prix de démonstration, non officiels)" : ""}.`,
        links: [{ href: "/menu", label: "Voir le menu" }],
      };
    }
    return {
      text: `Avec les prix actuellement enregistrés${settings.demoMode ? " — démonstration, non officiels" : ""}, voici des options dans votre budget : ${options
        .map((d) => `${d.name} (${formatFcfa(d.priceCents)})`)
        .join(", ")}.`,
      links: [{ href: "/menu", label: "Voir le menu" }],
    };
  }

  if (q.includes("vegetar") || q.includes("epice") || q.includes("porc")) {
    const filtered = dishes.filter((d) => {
      if (q.includes("vegetar")) return d.isVegetarian;
      if (q.includes("epice")) return d.isSpicy;
      if (q.includes("porc")) return d.isPorkFree;
      return true;
    });
    if (!filtered.length) {
      return {
        text: "Aucun plat correspondant n'est actuellement marqué dans le catalogue. Les filtres alimentaires doivent être validés par le restaurant.",
        links: [{ href: "/menu", label: "Voir le menu" }],
      };
    }
    return {
      text: `Plats correspondant à votre demande : ${filtered.map((d) => d.name).join(", ")}. Les allergènes ne sont affichés que s'ils ont été validés.`,
      links: [{ href: "/menu", label: "Filtrer le menu" }],
    };
  }

  const named = dishes.find((d) => q.includes(normalize(d.name)) || normalize(d.name).split(" ").some((part) => part.length > 3 && q.includes(part)));
  if (named) {
    const price = named.priceConfirmed
      ? formatFcfa(named.priceCents)
      : `${formatFcfa(named.priceCents)} — prix non confirmé`;
    return {
      text: `${named.name} (${named.category.name}). ${named.description} Prix : ${price}. Composition : ${named.composition ?? "non renseignée"}. Allergènes : ${named.allergensVerified ? named.allergensJson : "non validés par le restaurant"}.`,
      links: [{ href: `/menu/${named.slug}`, label: "Voir le plat" }],
    };
  }

  if (q.includes("togol") || q.includes("tradition") || q.includes("fufu") || q.includes("special")) {
    const local = dishes.filter((d) => d.category.slug === "specialites-togolaises");
    return {
      text: local.length
        ? `Spécialités actuellement enregistrées : ${local.map((d) => d.name).join(", ")}. Ces intitulés viennent des premières recherches et doivent être confirmés par la carte officielle.`
        : "Aucune spécialité togolaise n'est encore publiée.",
      links: [{ href: "/menu", label: "Voir le menu" }],
    };
  }

  if (q.includes("promo")) {
    const promos = await prisma.promoCode.findMany({ where: { isActive: true } });
    return {
      text: promos.length
        ? `Promotions actives : ${promos.map((p) => p.code).join(", ")}.`
        : "Aucune promotion active n'est enregistrée pour le moment.",
      links: [{ href: "/menu", label: "Voir le menu" }],
    };
  }

  if (q.includes("humain") || q.includes("personnel") || q.includes("parler")) {
    return {
      text: "Je vous oriente vers l'équipe du restaurant. Les coordonnées affichées restent à confirmer.",
      links: [{ href: "/contact", label: "Contacter le restaurant" }],
    };
  }

  const available = dishes.filter((d) => d.isDailySpecial || d.isPopular).slice(0, 5);
  return {
    text: `Je peux présenter les plats enregistrés, aider à réserver ou à commander, et répondre uniquement avec les données de la plateforme. ${
      available.length
        ? `Suggestions actuelles : ${available.map((d) => d.name).join(", ")}.`
        : "Le catalogue est encore en cours de validation."
    } Je n'invente ni prix, ni allergènes, ni disponibilités.`,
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
  const dishes = await prisma.dish.findMany({
    where: { isAvailable: true },
    include: { category: true },
    orderBy: { name: "asc" },
    take: 40,
  });

  const catalog = dishes
    .map((dish) => {
      const price = dish.priceConfirmed
        ? formatFcfa(dish.priceCents)
        : `${formatFcfa(dish.priceCents)} (prix non confirmé)`;
      return `- ${dish.name} | ${dish.category.name} | ${price} | ${dish.description}`;
    })
    .join("\n");

  const rodium = await callRodiumChat([
    {
      role: "system",
      content: [
        "Tu es l'assistant du restaurant Nopégali à Lomé.",
        "Réponds en français, de façon courte et utile.",
        "Utilise uniquement les données fournies. N'invente ni prix, ni allergènes, ni horaires, ni disponibilités.",
        "Si une information n'est pas confirmée, dis-le clairement.",
        `Restaurant : ${settings.name}, ${settings.address}, ${settings.city}.`,
        `Mode démonstration : ${settings.demoMode ? "oui" : "non"}.`,
        "Catalogue actuel :",
        catalog || "Aucun plat disponible.",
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
