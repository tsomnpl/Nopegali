import { NextResponse } from "next/server";
import { alertsWhere } from "@/lib/alerts";
import { prisma } from "@/lib/db";
import { isStaff } from "@/lib/roles";
import { getSession } from "@/lib/session";

export async function GET() {
  const session = await getSession();
  if (!session || !isStaff(session.role)) {
    return NextResponse.json({ error: "Accès réservé à l'équipe." }, { status: 401 });
  }
  const alerts = await prisma.notification.findMany({
    where: alertsWhere(session),
    select: { id: true, title: true, body: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  return NextResponse.json({ alerts }, { headers: { "Cache-Control": "no-store" } });
}
