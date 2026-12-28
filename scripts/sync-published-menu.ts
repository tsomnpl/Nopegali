import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import {
  HERO_IMAGE_PATH,
  PUBLISHED_CATEGORIES,
  PUBLISHED_DISHES,
  SHARING_IMAGE_PATH,
  TABLE_COUNT,
  fcfaToCents,
  tariffName,
} from "../prisma/published-menu";

const prisma = new PrismaClient();

async function main() {
  const settings = await prisma.restaurantSettings.findUnique({ where: { id: "default" } });
  if (!settings) {
    console.log("Aucune base initialisée, synchronisation du menu ignorée.");
    return;
  }

  const categoryIds = new Map<string, string>();
  for (const category of PUBLISHED_CATEGORIES) {
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name, sortOrder: category.sortOrder, isActive: true },
      create: { ...category, isActive: true },
    });
    categoryIds.set(category.slug, saved.id);
  }

  const publishedSlugs = PUBLISHED_DISHES.map((dish) => dish.slug);

  for (const dish of PUBLISHED_DISHES) {
    const categoryId = categoryIds.get(dish.categorySlug);
    if (!categoryId) continue;
    const existing = await prisma.dish.findUnique({
      where: { slug: dish.slug },
      include: { variants: true },
    });

    const prices = dish.pricesFcfa.map(fcfaToCents);
    const variants = dish.pricesFcfa.map((amount, index) => ({
      name: tariffName(amount),
      priceCents: fcfaToCents(amount),
      isDefault: index === 0,
    }));

    if (!existing) {
      await prisma.dish.create({
        data: {
          slug: dish.slug,
          name: dish.name,
          description: "",
          categoryId,
          priceCents: prices[0] ?? null,
          priceConfirmed: true,
          isAvailable: true,
          isVegetarian: false,
          isSpicy: false,
          isPorkFree: false,
          photoUrl: dish.photoUrl,
          sortOrder: dish.sortOrder,
          variants: { create: variants },
        },
      });
      continue;
    }

    // Un plat encore provisoire est aligné sur la transcription publiée.
    // Un plat déjà confirmé dans l'administration n'est pas écrasé, mais reçoit sa photo officielle s'il n'en a pas.
    if (!existing.priceConfirmed) {
      await prisma.dishVariant.deleteMany({ where: { dishId: existing.id } });
      await prisma.dish.update({
        where: { id: existing.id },
        data: {
          name: dish.name,
          description: "",
          categoryId,
          priceCents: prices[0] ?? null,
          priceConfirmed: true,
          isAvailable: true,
          isVegetarian: false,
          isSpicy: false,
          isPorkFree: false,
          isPopular: false,
          isDailySpecial: false,
          photoUrl: existing.photoUrl || dish.photoUrl,
          sortOrder: dish.sortOrder,
          variants: { create: variants },
        },
      });
    } else if (!existing.photoUrl) {
      await prisma.dish.update({
        where: { id: existing.id },
        data: { photoUrl: dish.photoUrl },
      });
    }
  }

  await prisma.dish.updateMany({
    where: {
      slug: { notIn: publishedSlugs },
      priceConfirmed: false,
    },
    data: { isAvailable: false },
  });

  await prisma.faqItem.updateMany({
    where: { question: "Les prix affichés sont-ils officiels ?" },
    data: {
      answer:
        "Les tarifs publiés sont ceux transcrits depuis la page TikTok du restaurant. La correspondance entre chaque montant et une portion doit encore être confirmée par l'établissement.",
    },
  });

  const gallery = await prisma.galleryItem.findFirst({
    where: { imageUrl: HERO_IMAGE_PATH },
  });
  if (!gallery) {
    await prisma.galleryItem.create({
      data: {
        title: "Photographie culinaire",
        caption: "Photographie fournie pour le site Nopégali.",
        kind: "DISH",
        imageUrl: HERO_IMAGE_PATH,
        published: true,
        sortOrder: 0,
      },
    });
  }

  const sharingGallery = await prisma.galleryItem.findFirst({
    where: { imageUrl: SHARING_IMAGE_PATH },
  });
  if (!sharingGallery) {
    await prisma.galleryItem.create({
      data: {
        title: "Une cuisine qui se partage",
        caption: "Autour d'un même plat chez Nopégali Boulevard.",
        kind: "DISH",
        imageUrl: SHARING_IMAGE_PATH,
        published: true,
        sortOrder: 1,
      },
    });
  }

  for (let number = 1; number <= TABLE_COUNT; number += 1) {
    const table = await prisma.diningTable.findUnique({ where: { number } });
    if (!table) {
      await prisma.diningTable.create({
        data: { number, label: `Table ${number}`, capacity: 4, zone: "CLASSIC", qrToken: randomBytes(16).toString("hex") },
      });
    } else if (/^VIP \d+$/.test(table.label)) {
      await prisma.diningTable.update({ where: { number }, data: { label: `Table ${number}` } });
    }
  }

  // null = jamais renseigné. Un numéro retiré dans Paramètres vaut "" et n'est pas rétabli.
  await prisma.restaurantSettings.updateMany({
    where: { id: "default", whatsapp: null },
    data: { whatsapp: "+228 98 67 75 42" },
  });

  console.log("Menu publié synchronisé.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
