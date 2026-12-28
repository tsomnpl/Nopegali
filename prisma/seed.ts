import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import {
  HERO_IMAGE_PATH,
  PUBLISHED_CATEGORIES,
  PUBLISHED_DISHES,
  SHARING_IMAGE_PATH,
  TABLE_COUNT,
  fcfaToCents,
  tariffName,
} from "./published-menu";

const prisma = new PrismaClient();

function token() {
  return randomBytes(16).toString("hex");
}

async function main() {
  if (process.env.SEED_IF_EMPTY === "1") {
    const existing = await prisma.restaurantSettings.findUnique({ where: { id: "default" } });
    if (existing) {
      console.log("Base déjà initialisée, seed ignoré.");
      return;
    }
  }

  await prisma.loyaltyLedger.deleteMany();
  await prisma.loyaltyAccount.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.tableRequest.deleteMany();
  await prisma.tableSession.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.recipeLine.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.dishExtra.deleteMany();
  await prisma.dishVariant.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.category.deleteMany();
  await prisma.diningTable.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.address.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.user.deleteMany();
  await prisma.pageContent.deleteMany();
  await prisma.faqItem.deleteMany();
  await prisma.galleryItem.deleteMany();
  await prisma.promoCode.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.eventQuote.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.restaurantSettings.deleteMany();

  const password = await bcrypt.hash("Demo-Nopegali-2026!", 12);

  const users = [
    { email: "admin@nopegali.demo", name: "Admin Démo", role: "ADMIN", phone: "90000001" },
    { email: "gerant@nopegali.demo", name: "Gérant Démo", role: "MANAGER", phone: "90000002" },
    { email: "salle@nopegali.demo", name: "Salle Démo", role: "FLOOR", phone: "90000003" },
    { email: "serveur@nopegali.demo", name: "Serveur Démo", role: "WAITER", phone: "90000004" },
    { email: "caisse@nopegali.demo", name: "Caisse Démo", role: "CASHIER", phone: "90000005" },
    { email: "cuisine@nopegali.demo", name: "Cuisine Démo", role: "COOK", phone: "90000006" },
    { email: "stocks@nopegali.demo", name: "Stocks Démo", role: "STOCK", phone: "90000007" },
    { email: "livreur@nopegali.demo", name: "Livreur Démo", role: "DRIVER", phone: "90000008" },
    { email: "client@nopegali.demo", name: "Client Démo", role: "CUSTOMER", phone: "90000009" },
  ];

  for (const user of users) {
    const created = await prisma.user.create({
      data: { ...user, passwordHash: password },
    });
    if (user.role === "CUSTOMER") {
      await prisma.loyaltyAccount.create({ data: { userId: created.id } });
    }
  }

  await prisma.restaurantSettings.create({
    data: {
      name: "Nopégali Restaurant",
      tagline: "Saveurs d'ici et d'ailleurs",
      address: "173, Boulevard du 13-Janvier, près de Média+",
      city: "Lomé",
      district: "Tokoin Doulassamé",
      phonesJson: JSON.stringify([
        "+228 22 22 94 00",
        "+228 22 22 94 01",
        "+228 90 04 45 23",
      ]),
      phonesVerified: false,
      instagram: "@nopegalitg",
      hoursJson: JSON.stringify({
        note: "Horaires non confirmés par le restaurant. Sources publiques contradictoires.",
        days: [
          { day: "Lundi", open: null, close: null },
          { day: "Mardi", open: null, close: null },
          { day: "Mercredi", open: null, close: null },
          { day: "Jeudi", open: null, close: null },
          { day: "Vendredi", open: null, close: null },
          { day: "Samedi", open: null, close: null },
          { day: "Dimanche", open: null, close: null },
        ],
      }),
      hoursVerified: false,
      hoursNote:
        "Les horaires publiés en ligne ne concordent pas. Le restaurant doit les confirmer dans l'administration.",
      aboutShort:
        "Nopégali Boulevard est présenté comme un restaurant de Lomé proposant une cuisine togolaise, africaine et européenne. Ces informations restent à valider auprès de l'établissement.",
      history:
        "L'histoire officielle de Nopégali n'a pas encore été fournie par le restaurant. Ce texte est un contenu provisoire, administrable, et ne doit pas être présenté comme un récit validé.",
      valuesText:
        "Les valeurs officielles seront publiées après validation par la direction. En attendant, la plateforme met l'accent sur l'accueil, la clarté des informations et le respect des données clients.",
      philosophy:
        "La philosophie culinaire officielle sera renseignée par le restaurant. Les spécialités évoquées dans les premières recherches comprennent notamment le fufu, les sauces togolaises et des plats d'inspiration européenne.",
      teamText: null,
      mapQuery: "173 Boulevard du 13 Janvier Lomé Togo",
      demoMode: true,
      deliveryEnabled: false,
      deliveryNotes:
        "Les conditions de livraison ne sont pas encore confirmées. Le module reste configurable dans l'administration.",
      pickupEnabled: true,
      dineInEnabled: true,
      minOrderCents: null,
      paymentsJson: JSON.stringify({
        payAtRestaurant: true,
        cashOnDelivery: false,
        tmoney: false,
        flooz: false,
        card: false,
        note: "Aucun prestataire Mobile Money n'est activé tant que le compte marchand et les clés API ne sont pas fournis.",
      }),
      seoTitle: "Nopégali Restaurant — Lomé, Boulevard du 13-Janvier",
      seoDescription:
        "Découvrir Nopégali Boulevard à Lomé : cuisine togolaise, africaine et européenne. Menu, réservation et commande, sous réserve de validation des informations par le restaurant.",
    },
  });

  const pages = [
    {
      slug: "cgv",
      title: "Conditions générales",
      body: "Ces conditions générales sont un modèle provisoire. Elles doivent être relues et validées par le restaurant et, si nécessaire, par un conseil juridique avant publication officielle.",
    },
    {
      slug: "confidentialite",
      title: "Politique de confidentialité",
      body: "Nopégali collecte uniquement les données nécessaires à la réservation, à la commande et au service client. Les données de démonstration ne doivent jamais être remplacées par des données personnelles réelles sans consentement. Le client peut demander l'export ou la suppression de ses données auprès du restaurant.",
    },
    {
      slug: "cookies",
      title: "Politique de cookies",
      body: "La plateforme utilise un cookie de session strictement nécessaire à la connexion. Aucun cookie publicitaire n'est déposé dans cette version. Cette politique devra être mise à jour si des outils de mesure d'audience sont ajoutés.",
    },
    {
      slug: "livraison",
      title: "Livraison et remboursement",
      body: "Les zones, frais, délais et conditions de remboursement ne sont pas encore confirmés. Ils seront publiés ici après validation commerciale par le restaurant.",
    },
    {
      slug: "mentions-legales",
      title: "Mentions légales",
      body: "Éditeur pressenti : Nopégali Restaurant, Nopégali Boulevard, Lomé, Togo. Les informations légales définitives (raison sociale, RCCM, responsable de publication) doivent être fournies par l'établissement.",
    },
  ];

  for (const page of pages) {
    await prisma.pageContent.create({ data: page });
  }

  const faqs = [
    {
      question: "Les prix affichés sont-ils officiels ?",
      answer:
        "Les tarifs publiés sont ceux transcrits depuis la page TikTok du restaurant. La correspondance entre chaque montant et une portion doit encore être confirmée par l'établissement.",
      sortOrder: 1,
    },
    {
      question: "Puis-je commander sans créer de compte ?",
      answer:
        "Oui. La commande invitée est possible. Un compte permet seulement de retrouver l'historique, les favoris et la fidélité.",
      sortOrder: 2,
    },
    {
      question: "Les allergènes sont-ils indiqués ?",
      answer:
        "Les allergènes ne seront affichés qu'après saisie et validation par le restaurant. En cas de doute, contactez l'équipe avant de commander.",
      sortOrder: 3,
    },
    {
      question: "Comment réserver une table ?",
      answer:
        "Utilisez le formulaire de réservation. La demande reste en attente jusqu'à confirmation par le personnel.",
      sortOrder: 4,
    },
  ];
  for (const faq of faqs) {
    await prisma.faqItem.create({ data: faq });
  }

  await prisma.galleryItem.createMany({
    data: [
      {
        title: "Photographie culinaire",
        kind: "DISH",
        caption: "Photographie fournie pour le site Nopégali.",
        imageUrl: HERO_IMAGE_PATH,
        published: true,
        sortOrder: 0,
      },
      {
        title: "Une cuisine qui se partage",
        kind: "DISH",
        caption: "Autour d'un même plat chez Nopégali Boulevard.",
        imageUrl: SHARING_IMAGE_PATH,
        published: true,
        sortOrder: 1,
      },
      { title: "Salle classique", kind: "SPACE", caption: "Photo officielle à fournir par le restaurant.", published: false, sortOrder: 2 },
      { title: "Salle VIP climatisée", kind: "SPACE", caption: "Photo officielle à fournir par le restaurant.", published: false, sortOrder: 3 },
      { title: "Façade Boulevard", kind: "SPACE", caption: "Photo officielle à fournir par le restaurant.", published: false, sortOrder: 4 },
    ],
  });

  const createdCats = [];
  for (const category of PUBLISHED_CATEGORIES) {
    createdCats.push(await prisma.category.create({ data: { ...category, isActive: true } }));
  }
  const cat = Object.fromEntries(createdCats.map((c) => [c.slug, c.id]));

  for (const dish of PUBLISHED_DISHES) {
    const prices = dish.pricesFcfa.map(fcfaToCents);
    await prisma.dish.create({
      data: {
        slug: dish.slug,
        name: dish.name,
        description: "",
        categoryId: cat[dish.categorySlug],
        priceCents: prices[0] ?? null,
        priceConfirmed: true,
        isAvailable: true,
        allergensJson: "[]",
        allergensVerified: false,
        photoUrl: dish.photoUrl,
        sortOrder: dish.sortOrder,
        variants: {
          create: dish.pricesFcfa.map((amount, index) => ({
            name: tariffName(amount),
            priceCents: fcfaToCents(amount),
            isDefault: index === 0,
          })),
        },
      },
    });
  }

  for (let i = 1; i <= TABLE_COUNT; i += 1) {
    await prisma.diningTable.create({
      data: {
        number: i,
        label: `Table ${i}`,
        capacity: [5, 6, 7, 8].includes(i) ? 6 : 4,
        zone: i === 7 || i === 8 ? "VIP" : "CLASSIC",
        qrToken: token(),
      },
    });
  }

  await prisma.inventoryItem.createMany({
    data: [
      { name: "Riz", unit: "kg", quantity: 0, alertAt: 5, supplier: "À renseigner" },
      { name: "Arachide", unit: "kg", quantity: 0, alertAt: 3, supplier: "À renseigner" },
      { name: "Gombo", unit: "kg", quantity: 0, alertAt: 2, supplier: "À renseigner" },
    ],
  });

  await prisma.promoCode.create({
    data: {
      code: "DEMO10",
      description: "Code de démonstration, inactif tant que le restaurant ne l'active pas.",
      percentOff: 10,
      isActive: false,
    },
  });

  console.log("Seed terminé. Comptes démo : *@nopegali.demo / Demo-Nopegali-2026!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
