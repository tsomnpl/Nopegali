"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { makeCode } from "@/lib/format";
import { getSession } from "@/lib/session";
import { canManageReservations } from "@/lib/roles";
import { getSettings } from "@/lib/settings";

function toMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export async function createReservationAction(formData: FormData) {
  const settings = await getSettings();
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const date = String(formData.get("date") ?? "");
  const time = String(formData.get("time") ?? "");
  const partySize = Number(formData.get("partySize") ?? 0);
  const zone = String(formData.get("zone") ?? "CLASSIC");
  const specialRequests = String(formData.get("specialRequests") ?? "").trim();

  if (!name || !phone || !date || !time || partySize < 1) {
    return { error: "Merci de renseigner nom, téléphone, date, heure et nombre de personnes." };
  }
  if (partySize > settings.maxPartySize) {
    return { error: `Pour plus de ${settings.maxPartySize} personnes, contactez le restaurant.` };
  }

  const start = toMinutes(time);
  const end = start + settings.reservationSlotMinutes;
  const sameDay = await prisma.reservation.findMany({
    where: {
      date,
      zone,
      status: { in: ["PENDING", "CONFIRMED", "SEATED"] },
    },
  });

  const tables = await prisma.diningTable.findMany({
    where: { zone, isActive: true, capacity: { gte: partySize } },
  });
  if (!tables.length) {
    return { error: "Aucune table de cette zone ne peut accueillir ce nombre de personnes." };
  }

  const overlapping = sameDay.filter((reservation) => {
    const otherStart = toMinutes(reservation.time);
    const otherEnd = otherStart + settings.reservationSlotMinutes + settings.reservationBufferMinutes;
    return start < otherEnd && end + settings.reservationBufferMinutes > otherStart;
  });

  const reservedSeats = overlapping.reduce((sum, r) => sum + r.partySize, 0);
  const capacity = tables.reduce((sum, t) => sum + t.capacity, 0);
  if (reservedSeats + partySize > capacity) {
    return { error: "Ce créneau n'a plus assez de capacité. Choisissez un autre horaire." };
  }

  const session = await getSession();
  const reservation = await prisma.reservation.create({
    data: {
      code: makeCode("RES"),
      userId: session?.role === "CUSTOMER" ? session.id : null,
      name,
      phone,
      email: email || null,
      date,
      time,
      partySize,
      zone,
      specialRequests: specialRequests || null,
      isGroup: partySize >= 8,
      status: "PENDING",
    },
  });

  await prisma.notification.create({
    data: {
      audience: "FLOOR,WAITER",
      title: `Réservation ${reservation.code}`,
      body: `${name} · ${partySize} pers. · ${date} ${time}`,
      href: "/admin/reservations",
    },
  });

  revalidatePath("/admin/reservations");
  return { ok: true, code: reservation.code };
}

export async function updateReservationStatusAction(id: string, status: string) {
  const session = await getSession();
  if (!session || !canManageReservations(session.role)) {
    return { error: "Permission refusée." };
  }
  await prisma.reservation.update({ where: { id }, data: { status } });
  await prisma.auditLog.create({
    data: {
      userId: session.id,
      action: "RESERVATION_STATUS",
      entity: "Reservation",
      entityId: id,
      details: status,
    },
  });
  revalidatePath("/admin/reservations");
  revalidatePath("/salle");
  return { ok: true };
}

export async function cancelReservationAction(code: string, phone: string) {
  const reservation = await prisma.reservation.findUnique({ where: { code } });
  if (!reservation || reservation.phone !== phone.trim()) {
    return { error: "Réservation introuvable." };
  }
  if (["CANCELLED", "COMPLETED"].includes(reservation.status)) {
    return { error: "Cette réservation ne peut plus être annulée." };
  }
  await prisma.reservation.update({
    where: { id: reservation.id },
    data: { status: "CANCELLED" },
  });
  await prisma.notification.create({
    data: {
      audience: "FLOOR,WAITER",
      title: `Réservation annulée ${reservation.code}`,
      body: `${reservation.name} · ${reservation.date} ${reservation.time}`,
      href: "/admin/reservations",
    },
  });
  revalidatePath("/admin/reservations");
  return { ok: true };
}
