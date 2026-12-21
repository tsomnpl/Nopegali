"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { makeCode } from "@/lib/format";
import { getSession } from "@/lib/session";
import { canManageOrders } from "@/lib/roles";
import { getSettings } from "@/lib/settings";

export type CartItemInput = {
  dishId: string;
  variantId?: string;
  quantity: number;
  notes?: string;
};

export async function placeOrderAction(input: {
  items: CartItemInput[];
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  fulfillment: string;
  paymentMethod: string;
  notes?: string;
  tableToken?: string;
  promoCode?: string;
}) {
  const settings = await getSettings();
  if (!input.items.length) return { error: "Le panier est vide." };
  if (!input.guestName.trim() || !input.guestPhone.trim()) {
    return { error: "Nom et téléphone sont requis." };
  }

  const dishes = await prisma.dish.findMany({
    where: { id: { in: input.items.map((i) => i.dishId) } },
    include: { variants: true },
  });
  const byId = Object.fromEntries(dishes.map((d) => [d.id, d]));

  let subtotal = 0;
  const lines = [];
  for (const item of input.items) {
    const dish = byId[item.dishId];
    if (!dish || !dish.isAvailable) {
      return { error: "Un plat du panier n'est plus disponible." };
    }
    const pricedVariants = dish.variants.filter((variant) => variant.priceCents != null);
    const variant = item.variantId
      ? pricedVariants.find((entry) => entry.id === item.variantId)
      : pricedVariants.length === 1
        ? pricedVariants[0]
        : undefined;
    if (pricedVariants.length > 1 && !variant) {
      return { error: `Choisissez un tarif publié pour ${dish.name}.` };
    }
    const unitPriceCents = variant?.priceCents ?? dish.priceCents;
    if (unitPriceCents == null || !dish.priceConfirmed) {
      return { error: `${dish.name} n'a pas encore de prix confirmé.` };
    }
    const quantity = Math.max(1, Math.min(20, item.quantity));
    subtotal += unitPriceCents * quantity;
    lines.push({
      dishId: dish.id,
      name: variant ? `${dish.name} · ${variant.name}` : dish.name,
      quantity,
      unitPriceCents,
      notes: item.notes ?? null,
    });
  }

  if (settings.minOrderCents && subtotal < settings.minOrderCents) {
    return { error: "Le minimum de commande n'est pas atteint." };
  }

  let discount = 0;
  if (input.promoCode) {
    const promo = await prisma.promoCode.findUnique({
      where: { code: input.promoCode.trim().toUpperCase() },
    });
    if (promo?.isActive && promo.percentOff) {
      discount = Math.round((subtotal * promo.percentOff) / 100);
    }
  }

  let tableId: string | undefined;
  if (input.tableToken) {
    const table = await prisma.diningTable.findUnique({
      where: { qrToken: input.tableToken },
    });
    if (!table || !table.isActive) {
      return { error: "QR Code de table invalide." };
    }
    tableId = table.id;
  }

  const session = await getSession();
  const paymentMethod = input.paymentMethod;
  const allowedOffline = ["PAY_AT_RESTAURANT", "CASH_ON_DELIVERY"].includes(paymentMethod);
  const wantsMobile = ["TMONEY", "FLOOZ", "CARD"].includes(paymentMethod);

  if (wantsMobile) {
    const enabled =
      (paymentMethod === "TMONEY" && settings.payments.tmoney) ||
      (paymentMethod === "FLOOZ" && settings.payments.flooz) ||
      (paymentMethod === "CARD" && settings.payments.card);
    if (!enabled) {
      return {
        error:
          "Ce moyen de paiement n'est pas encore activé. Aucune transaction n'a été initiée.",
      };
    }
  } else if (!allowedOffline) {
    return { error: "Moyen de paiement non reconnu." };
  }

  const order = await prisma.order.create({
    data: {
      number: makeCode("CMD"),
      userId: session?.role === "CUSTOMER" ? session.id : null,
      guestName: input.guestName.trim(),
      guestPhone: input.guestPhone.trim(),
      guestEmail: input.guestEmail?.trim() || null,
      channel: tableId ? "QR" : "ONLINE",
      fulfillment: tableId ? "DINE_IN" : input.fulfillment,
      tableId,
      paymentMethod,
      paymentStatus: "UNPAID",
      subtotalCents: subtotal,
      discountCents: discount,
      totalCents: subtotal - discount,
      notes: input.notes?.trim() || null,
      promoCode: input.promoCode?.trim() || null,
      items: { create: lines },
      payments: {
        create: {
          provider: wantsMobile ? "PENDING_PROVIDER" : "OFFLINE",
          method: paymentMethod,
          status: "PENDING",
          amountCents: subtotal - discount,
        },
      },
    },
  });

  if (tableId) {
    await prisma.diningTable.update({
      where: { id: tableId },
      data: { status: "OCCUPIED" },
    });
  }

  await prisma.notification.create({
    data: {
      audience: "STAFF",
      title: `Nouvelle commande ${order.number}`,
      body: `${order.guestName} · ${order.totalCents / 100} FCFA`,
      href: "/admin/commandes",
    },
  });

  revalidatePath("/admin");
  revalidatePath("/cuisine");
  revalidatePath("/salle");
  return { ok: true, orderId: order.id, number: order.number };
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  const session = await getSession();
  if (!session || !canManageOrders(session.role)) {
    return { error: "Permission refusée." };
  }
  const allowed = [
    "PENDING",
    "ACCEPTED",
    "PREPARING",
    "READY",
    "SERVED",
    "COMPLETED",
    "CANCELLED",
  ];
  if (!allowed.includes(status)) return { error: "Statut invalide." };

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
  });

  if (status === "COMPLETED" && order.userId && order.paymentStatus === "PAID") {
    const settings = await getSettings();
    if (settings.loyaltyEnabled) {
      const points = Math.floor(order.totalCents / 100000) * settings.pointsPerThousandFcfa;
      if (points > 0) {
        const account = await prisma.loyaltyAccount.upsert({
          where: { userId: order.userId },
          update: { points: { increment: points } },
          create: { userId: order.userId, points },
        });
        await prisma.loyaltyLedger.create({
          data: { accountId: account.id, delta: points, reason: `Commande ${order.number}` },
        });
      }
    }
  }

  await prisma.auditLog.create({
    data: {
      userId: session.id,
      action: "ORDER_STATUS",
      entity: "Order",
      entityId: orderId,
      details: status,
    },
  });

  revalidatePath("/admin/commandes");
  revalidatePath("/cuisine");
  revalidatePath("/salle");
  return { ok: true };
}

export async function markOrderPaidAction(orderId: string) {
  const session = await getSession();
  if (!session || !["ADMIN", "MANAGER", "CASHIER"].includes(session.role)) {
    return { error: "Seul un caissier ou un responsable peut confirmer un encaissement." };
  }
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus: "PAID" },
  });
  await prisma.payment.updateMany({
    where: { orderId },
    data: { status: "PAID", provider: "OFFLINE_CONFIRMED" },
  });
  await prisma.auditLog.create({
    data: {
      userId: session.id,
      action: "PAYMENT_CONFIRMED",
      entity: "Order",
      entityId: order.id,
      details: "Encaissement confirmé manuellement. Aucune passerelle externe n'a été simulée.",
    },
  });
  revalidatePath("/admin/commandes");
  revalidatePath("/salle");
  return { ok: true };
}
