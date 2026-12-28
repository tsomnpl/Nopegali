"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession, clearSession } from "@/lib/session";
import { isClerkConfigured } from "@/lib/clerk";
import { isStaff, staffHome, type Role } from "@/lib/roles";

const USE_CLERK = { error: "Utilisez la page de connexion du site." };

export async function loginAction(formData: FormData) {
  if (isClerkConfigured()) return USE_CLERK;
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "");

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return { error: "Identifiants incorrects." };
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return { error: "Compte temporairement verrouillé. Réessayez plus tard." };
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const failed = user.failedLogins + 1;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLogins: failed,
        lockedUntil: failed >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null,
      },
    });
    return { error: "Identifiants incorrects." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null },
  });
  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as Role,
  });

  if (next.startsWith("/")) redirect(next);
  if (isStaff(user.role)) redirect(staffHome(user.role));
  redirect("/compte");
}

export async function registerAction(formData: FormData) {
  if (isClerkConfigured()) return USE_CLERK;
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const phone = String(formData.get("phone") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (name.length < 2 || !email.includes("@") || password.length < 8) {
    return { error: "Nom, e-mail valide et mot de passe d'au moins 8 caractères requis." };
  }

  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) return { error: "Un compte existe déjà avec cet e-mail." };

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      passwordHash: await bcrypt.hash(password, 12),
      role: "CUSTOMER",
    },
  });
  await prisma.loyaltyAccount.create({ data: { userId: user.id } });
  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: "CUSTOMER",
  });
  redirect("/compte");
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}
