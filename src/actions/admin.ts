"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { parsePriceList } from "@/lib/menu";
import { getSession } from "@/lib/session";
import {
  canAccessFloor,
  canManageContent,
  canManageMenu,
  canManageStock,
} from "@/lib/roles";

async function requireRole(check: (role: string) => boolean) {
  const session = await getSession();
  if (!session || !check(session.role)) {
    throw new Error("Permission refusée.");
  }
  return session;
}

export async function saveDishAction(formData: FormData) {
  const session = await requireRole(canManageMenu);
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const priceRaw = String(formData.get("price") ?? "").trim();
  const amounts = parsePriceList(priceRaw);
  const priceCents = amounts[0] != null ? Math.round(amounts[0] * 100) : null;
  const priceConfirmed = formData.get("priceConfirmed") === "on";
  const photoUrl = String(formData.get("photoUrl") ?? "").trim() || null;

  const data = {
    name,
    slug,
    description,
    categoryId,
    priceCents,
    priceConfirmed,
    photoUrl,
    composition: String(formData.get("composition") ?? "").trim() || null,
    isAvailable: formData.get("isAvailable") === "on",
    isPopular: formData.get("isPopular") === "on",
    isNew: formData.get("isNew") === "on",
    isDailySpecial: formData.get("isDailySpecial") === "on",
    isVegetarian: formData.get("isVegetarian") === "on",
    isSpicy: formData.get("isSpicy") === "on",
    isPorkFree: formData.get("isPorkFree") === "on",
    allergensVerified: formData.get("allergensVerified") === "on",
    allergensJson: JSON.stringify(
      String(formData.get("allergens") ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean),
    ),
  };

  const saved = id
    ? await prisma.dish.update({ where: { id }, data })
    : await prisma.dish.create({ data });

  await prisma.dishVariant.deleteMany({ where: { dishId: saved.id } });
  if (amounts.length) {
    await prisma.dishVariant.createMany({
      data: amounts.map((amount, index) => ({
        dishId: saved.id,
        name: `Tarif ${amount.toLocaleString("fr-FR")} FCFA`,
        priceCents: Math.round(amount * 100),
        isDefault: index === 0,
      })),
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      action: id ? "DISH_UPDATE" : "DISH_CREATE",
      entity: "Dish",
      entityId: id || slug,
    },
  });
  revalidatePath("/menu");
  revalidatePath("/");
  revalidatePath("/admin/menu");
}

export async function saveCategoryAction(formData: FormData) {
  await requireRole(canManageMenu);
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
  if (!name || !slug) return;
  await prisma.category.upsert({
    where: { slug },
    update: {
      name,
      isActive: formData.get("isActive") === "on",
      sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
    },
    create: {
      name,
      slug,
      isActive: true,
      sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
    },
  });
  revalidatePath("/menu");
  revalidatePath("/admin/menu");
}

export async function saveGalleryItemAction(formData: FormData) {
  await requireRole(canManageContent);
  const id = String(formData.get("id") ?? "");
  const data = {
    title: String(formData.get("title") ?? "").trim(),
    caption: String(formData.get("caption") ?? "").trim() || null,
    kind: String(formData.get("kind") ?? "DISH"),
    imageUrl: String(formData.get("imageUrl") ?? "").trim() || null,
    published: formData.get("published") === "on",
    sortOrder: Number(formData.get("sortOrder") ?? 0) || 0,
  };
  if (!data.title) return;
  if (id) {
    await prisma.galleryItem.update({ where: { id }, data });
  } else {
    await prisma.galleryItem.create({ data });
  }
  revalidatePath("/galerie");
  revalidatePath("/");
  revalidatePath("/admin/contenus");
}

export async function saveSettingsAction(formData: FormData) {
  const session = await requireRole(canManageContent);
  await prisma.restaurantSettings.update({
    where: { id: "default" },
    data: {
      name: String(formData.get("name") ?? ""),
      tagline: String(formData.get("tagline") ?? ""),
      address: String(formData.get("address") ?? ""),
      district: String(formData.get("district") ?? ""),
      city: String(formData.get("city") ?? ""),
      phonesJson: JSON.stringify(
        String(formData.get("phones") ?? "")
          .split("\n")
          .map((v) => v.trim())
          .filter(Boolean),
      ),
      phonesVerified: formData.get("phonesVerified") === "on",
      whatsapp: String(formData.get("whatsapp") ?? "") || null,
      instagram: String(formData.get("instagram") ?? "") || null,
      facebook: String(formData.get("facebook") ?? "") || null,
      hoursNote: String(formData.get("hoursNote") ?? ""),
      hoursVerified: formData.get("hoursVerified") === "on",
      hoursJson: JSON.stringify({
        note: String(formData.get("hoursNote") ?? ""),
        days: String(formData.get("hours") ?? "")
          .split("\n")
          .map((line) => {
            const [day, open, close] = line.split("|").map((v) => v.trim());
            return { day, open: open || null, close: close || null };
          })
          .filter((d) => d.day),
      }),
      aboutShort: String(formData.get("aboutShort") ?? ""),
      history: String(formData.get("history") ?? ""),
      valuesText: String(formData.get("valuesText") ?? ""),
      philosophy: String(formData.get("philosophy") ?? ""),
      demoMode: formData.get("demoMode") === "on",
      deliveryEnabled: formData.get("deliveryEnabled") === "on",
      deliveryNotes: String(formData.get("deliveryNotes") ?? ""),
      pickupEnabled: formData.get("pickupEnabled") === "on",
      dineInEnabled: formData.get("dineInEnabled") === "on",
    },
  });
  await prisma.auditLog.create({
    data: { userId: session.id, action: "SETTINGS_UPDATE", entity: "RestaurantSettings" },
  });
  revalidatePath("/");
  revalidatePath("/admin/parametres");
}

export async function savePageAction(formData: FormData) {
  await requireRole(canManageContent);
  const slug = String(formData.get("slug") ?? "");
  await prisma.pageContent.update({
    where: { slug },
    data: {
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      published: formData.get("published") === "on",
    },
  });
  revalidatePath(`/${slug}`);
  revalidatePath("/admin/contenus");
}

export async function adjustStockAction(formData: FormData) {
  const session = await requireRole(canManageStock);
  const id = String(formData.get("id") ?? "");
  const delta = Number(formData.get("delta") ?? 0);
  const reason = String(formData.get("reason") ?? "Ajustement manuel");
  await prisma.inventoryItem.update({
    where: { id },
    data: { quantity: { increment: delta } },
  });
  await prisma.stockMovement.create({ data: { itemId: id, delta, reason } });
  await prisma.auditLog.create({
    data: { userId: session.id, action: "STOCK_ADJUST", entity: "InventoryItem", entityId: id },
  });
  revalidatePath("/admin/stocks");
}

export async function createTableRequestAction(token: string, type: string) {
  const table = await prisma.diningTable.findUnique({ where: { qrToken: token } });
  if (!table || !table.isActive) return { error: "Table introuvable." };
  const allowed = ["WAITER", "WATER", "BILL", "ASSISTANCE"];
  if (!allowed.includes(type)) return { error: "Demande invalide." };
  await prisma.tableRequest.create({ data: { tableId: table.id, type } });
  await prisma.notification.create({
    data: {
      audience: "STAFF",
      title: `Table ${table.number}`,
      body: type,
      href: "/salle",
    },
  });
  revalidatePath("/salle");
  return { ok: true };
}

export async function closeTableRequestAction(id: string) {
  const session = await getSession();
  if (!session || !canAccessFloor(session.role)) return { error: "Permission refusée." };
  await prisma.tableRequest.update({ where: { id }, data: { status: "DONE" } });
  revalidatePath("/salle");
  return { ok: true };
}

export async function submitContactAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  if (!name || !message) return { error: "Nom et message requis." };
  await prisma.contactMessage.create({
    data: {
      name,
      phone: String(formData.get("phone") ?? "") || null,
      email: String(formData.get("email") ?? "") || null,
      message,
    },
  });
  return { ok: true };
}

export async function submitEventQuoteAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const eventType = String(formData.get("eventType") ?? "").trim();
  const date = String(formData.get("date") ?? "");
  const guests = Number(formData.get("guests") ?? 0);
  if (!name || !phone || !eventType || !date || guests < 1) {
    return { error: "Merci de compléter les champs obligatoires." };
  }
  await prisma.eventQuote.create({
    data: {
      name,
      phone,
      email: String(formData.get("email") ?? "") || null,
      eventType,
      date,
      guests,
      budgetNote: String(formData.get("budgetNote") ?? "") || null,
      menuWish: String(formData.get("menuWish") ?? "") || null,
      needs: String(formData.get("needs") ?? "") || null,
    },
  });
  return { ok: true };
}
