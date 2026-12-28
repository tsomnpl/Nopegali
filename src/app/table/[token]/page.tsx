import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { TableActions } from "@/components/TableActions";
import { prisma } from "@/lib/db";

export default async function TablePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const table = await prisma.diningTable.findUnique({ where: { qrToken: token } });
  if (!table || !table.isActive) notFound();

  return (
    <PublicShell>
      <PageHero
        kicker="Service à table"
        title={table.label}
        lede={`Zone ${table.zone === "VIP" ? "VIP" : "classique"} · ${table.capacity} places`}
      />
      <div className="container-page pb-16">
        <div className="mt-8 grid gap-4">
          <TableActions token={token} tableLabel={table.label} tableNumber={table.number} />
          <Link href="/menu" className="btn">
            Ouvrir le menu
          </Link>
          <Link href="/panier" className="btn btn-ghost">
            Envoyer une commande
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
