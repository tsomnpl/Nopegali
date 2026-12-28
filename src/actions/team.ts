"use server";

import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { isAllowlistedAdmin } from "@/lib/admin-emails";
import { prisma } from "@/lib/db";
import { ASSIGNABLE_ROLES, ROLE_LABELS } from "@/lib/roles";
import { getSession } from "@/lib/session";

export type TeamFormState = { error?: string; message?: string };

export async function saveTeamMemberAction(_state: TeamFormState, formData: FormData): Promise<TeamFormState> {
  const session = await getSession();
  if (session?.role !== "ADMIN") return { error: "Seul l'administrateur peut gérer l'équipe." };

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = ASSIGNABLE_ROLES.find((entry) => entry === formData.get("role"));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Saisissez une adresse e-mail valide." };
  if (!role) return { error: "Choisissez un rôle." };
  if (isAllowlistedAdmin(email)) return { error: "Cette adresse est déjà administrateur : elle voit tout." };

  const user = await prisma.user.upsert({
    where: { email },
    update: { role, isActive: true },
    // Nom vide : il est rempli à la première connexion.
    create: { email, role, name: "", passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 12) },
  });
  await prisma.auditLog.create({
    data: { userId: session.id, action: "TEAM_ROLE", entity: "User", entityId: user.id, details: `${email} : ${ROLE_LABELS[role]}` },
  });
  revalidatePath("/admin/equipe");
  return { message: `Accès enregistré pour ${email}.` };
}

export async function removeTeamMemberAction(formData: FormData) {
  const session = await getSession();
  if (session?.role !== "ADMIN") throw new Error("Permission refusée.");
  const id = String(formData.get("id") ?? "");
  const member = await prisma.user.findFirst({ where: { id, role: { in: [...ASSIGNABLE_ROLES] } } });
  if (member) {
    await prisma.user.update({ where: { id }, data: { role: "CUSTOMER" } });
    await prisma.auditLog.create({
      data: { userId: session.id, action: "TEAM_REMOVE", entity: "User", entityId: id, details: member.email },
    });
  }
  revalidatePath("/admin/equipe");
}
