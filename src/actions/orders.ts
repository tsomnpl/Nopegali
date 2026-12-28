"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { fulfillmentLabel, makeCode } from "@/lib/format";
import { getSession } from "@/lib/session";
import { orderAudience, serviceSignal } from "@/lib/alerts";
import { isDrinkItem } from "@/lib/menu";
import { canCollectPayment, canServeDrinks, orderStatusesFor } from "@/lib/roles";
import { getSettings } from "@/lib/settings";

const CUSTOMER_CANCEL_ACTION = "ORDER_CANCELLED_BY_CUSTOMER";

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
  tableNumber?: number;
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
  if (input.fulfillment === "DINE_IN") {
    const table = input.tableToken
      ? await prisma.diningTable.findUnique({ where: { qrToken: input.tableToken } })
      : Number.isInteger(input.tableNumber)
        ? await prisma.diningTable.findUnique({ where: { number: input.tableNumber } })
        : null;
    if (!table || !table.isActive) {
      return { error: "Choisissez votre table pour manger sur place." };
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
    include: { table: true, items: { include: { dish: { include: { category: true } } } } },
    data: {
      number: makeCode("CMD"),
      userId: session?.role === "CUSTOMER" ? session.id : null,
      guestName: input.guestName.trim(),
      guestPhone: input.guestPhone.trim(),
      guestEmail: input.guestEmail?.trim() || null,
      channel: tableId && input.tableToken ? "QR" : "ONLINE",
      fulfillment: input.fulfillment,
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
      audience: orderAudience(order.items),
      title: `Nouvelle commande ${order.number}`,
      body: `${order.guestName} · ${order.table?.label ?? fulfillmentLabel(order.fulfillment)} · ${order.totalCents / 100} FCFA`,
      href: "/admin/commandes",
    },
  });

  revalidatePath("/admin");
  revalidatePath("/cuisine");
  revalidatePath("/boissons");
  revalidatePath("/salle");
  return { ok: true, orderId: order.id, number: order.number };
}

async function releaseTable(tableId: string | null) {
  if (!tableId) return;
  const active = await prisma.order.count({
    where: { tableId, status: { notIn: ["COMPLETED", "CANCELLED"] } },
  });
  if (!active) await prisma.diningTable.update({ where: { id: tableId }, data: { status: "FREE" } });
}

export async function markDrinksReadyAction(orderId: string) {
  const session = await getSession();
  if (!session || !canServeDrinks(session.role)) return { error: "Permission refusée." };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { table: true, items: { include: { dish: { include: { category: true } } } } },
  });
  if (!order) return { error: "Commande introuvable." };
  const drinks = order.items.filter(isDrinkItem);
  const drinksOnly = drinks.length === order.items.length;

  const done = await prisma.$transaction(async (tx) => {
    // Verrouille la commande : le client peut l'annuler au même moment.
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: { notIn: ["CANCELLED", "COMPLETED"] } },
      data: { updatedAt: new Date() },
    });
    if (!count) return false;
    await tx.orderItem.updateMany({
      where: { id: { in: drinks.map((item) => item.id) }, readyAt: null },
      data: { readyAt: new Date() },
    });
    if (drinksOnly) {
      await tx.order.updateMany({
        where: { id: orderId, status: { in: ["PENDING", "ACCEPTED", "PREPARING"] } },
        data: { status: "READY" },
      });
    }
    await tx.auditLog.create({
      data: { userId: session.id, action: "DRINKS_READY", entity: "Order", entityId: orderId },
    });
    await tx.notification.create({
      data: {
        audience: serviceSignal(session.id),
        title: `Boissons prêtes ${order.number}`,
        body: `${order.table?.label ?? fulfillmentLabel(order.fulfillment)} · ${order.guestName}`,
      },
    });
    return true;
  });

  revalidatePath("/boissons");
  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  if (!done) return { error: "Cette commande est annulée ou terminée." };
  return { ok: true };
}

export async function cancelOrderAction(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { dish: { include: { category: true } } } } },
  });
  if (!order) return { error: "Commande introuvable." };
  if (order.userId) {
    const session = await getSession();
    if (session?.id !== order.userId) {
      return { error: "Connectez-vous avec le compte qui a passé cette commande pour l'annuler." };
    }
  }

  const cancelled = await prisma.$transaction(async (tx) => {
    // La condition sur le statut évite d'annuler une commande que la cuisine vient d'accepter.
    const { count } = await tx.order.updateMany({
      where: {
        id: order.id,
        status: "PENDING",
        paymentStatus: "UNPAID",
        items: { none: { readyAt: { not: null } } },
      },
      data: { status: "CANCELLED" },
    });
    if (!count) return false;
    await tx.payment.updateMany({
      where: { orderId: order.id, status: "PENDING" },
      data: { status: "CANCELLED" },
    });
    await tx.auditLog.create({
      data: {
        userId: order.userId,
        action: CUSTOMER_CANCEL_ACTION,
        entity: "Order",
        entityId: order.id,
      },
    });
    await tx.notification.create({
      data: {
        audience: orderAudience(order.items),
        title: `Commande annulée ${order.number}`,
        body: `${order.guestName} a annulé sa commande.`,
        href: "/admin/commandes",
      },
    });
    return true;
  });

  revalidatePath(`/commande/${order.id}`);
  if (!cancelled) {
    return { error: "Cette commande est déjà prise en charge. Contactez le restaurant pour l'annuler." };
  }
  await releaseTable(order.tableId);
  revalidatePath("/admin");
  revalidatePath("/admin/commandes");
  revalidatePath("/cuisine");
  revalidatePath("/boissons");
  revalidatePath("/salle");
  revalidatePath("/compte");
  return { ok: true };
}

export async function updateOrderStatusAction(orderId: string, status: string) {
  const session = await getSession();
  if (!session || !orderStatusesFor(session.role).includes(status)) {
    return { error: "Permission refusée." };
  }
  // Un écran cuisine resté ouvert ne doit pas relancer une commande que le client a annulée.
  const cancelledByCustomer = await prisma.auditLog.findFirst({
    where: { entity: "Order", entityId: orderId, action: CUSTOMER_CANCEL_ACTION },
  });
  if (cancelledByCustomer) {
    revalidatePath("/admin/commandes");
    revalidatePath("/cuisine");
    return { error: "Le client a annulé cette commande." };
  }

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status },
    include: { table: true },
  });
  if (status === "READY") {
    await prisma.notification.create({
      data: {
        audience: serviceSignal(session.id),
        title: `Commande prête ${order.number}`,
        body: `${order.table?.label ?? fulfillmentLabel(order.fulfillment)} · ${order.guestName}`,
      },
    });
  }
  if (["COMPLETED", "CANCELLED"].includes(status)) await releaseTable(order.tableId);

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
  if (!session || !canCollectPayment(session.role)) {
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
