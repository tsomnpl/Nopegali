import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth, currentUser } from "@clerk/nextjs/server";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { prisma } from "./db";
import { isAllowlistedAdmin } from "./admin-emails";
import { isClerkConfigured } from "./clerk";
import { canOpenStaffPage, isStaff, staffHome, type Role } from "./roles";

const COOKIE = "nopegali_session";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value) {
    throw new Error("SESSION_SECRET manquant");
  }
  return new TextEncoder().encode(value);
}

export async function createSession(user: SessionUser) {
  const token = await new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());

  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

async function getCookieSession(): Promise<SessionUser | null> {
  if (!process.env.SESSION_SECRET) return null;
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.id || !payload.email || !payload.role || !payload.name) return null;
    const user = await prisma.user.findUnique({ where: { id: String(payload.id) } });
    if (!user || !user.isActive) return null;
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    };
  } catch {
    return null;
  }
}

async function getClerkSession(): Promise<SessionUser | null> {
  if (!isClerkConfigured()) return null;

  try {
    const { userId } = await auth();
    if (!userId) return null;

    const clerkUser = await currentUser();
    const primaryEmail = clerkUser?.primaryEmailAddress;
    // Les rôles sont attribués par e-mail : une adresse non vérifiée ne doit jamais en recevoir un.
    if (primaryEmail?.verification?.status !== "verified") return null;
    const email = primaryEmail.emailAddress.trim().toLowerCase();

    const name =
      [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ").trim() ||
      clerkUser?.username ||
      email.split("@")[0];

    const allowlisted = isAllowlistedAdmin(email);
    const existing =
      (await prisma.user.findUnique({ where: { clerkUserId: userId } })) ??
      (await prisma.user.findUnique({ where: { email } }));

    const nextRole = allowlisted
      ? "ADMIN"
      : existing?.role === "ADMIN"
        ? "CUSTOMER"
        : (existing?.role ?? "CUSTOMER");

    const user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            clerkUserId: userId,
            email,
            name: existing.name || name,
            role: nextRole,
            isActive: true,
          },
        })
      : await prisma.user.create({
          data: {
            clerkUserId: userId,
            email,
            name,
            role: allowlisted ? "ADMIN" : "CUSTOMER",
            passwordHash: await bcrypt.hash(randomBytes(24).toString("hex"), 12),
          },
        });

    if (!existing && user.role === "CUSTOMER") {
      await prisma.loyaltyAccount.create({ data: { userId: user.id } }).catch(() => undefined);
    }

    if (!user.isActive) return null;

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role as Role,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  // Les comptes à mot de passe (dont les comptes de démonstration) ne servent que sans Clerk.
  return isClerkConfigured() ? getClerkSession() : getCookieSession();
}

export async function requireStaffPage(href: string) {
  const session = await getSession();
  if (!session || !isStaff(session.role)) redirect("/equipe/connexion");
  if (!canOpenStaffPage(session.role, href)) redirect(staffHome(session.role));
  return session;
}

export async function requireUser() {
  const session = await getSession();
  if (!session) {
    throw new Error("AUTH_REQUIRED");
  }
  return session;
}
