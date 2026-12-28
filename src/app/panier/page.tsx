import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { CheckoutForm } from "@/components/CheckoutForm";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { TABLE_COUNT } from "../../../prisma/published-menu";

export default async function CartPage() {
  const [settings, tables] = await Promise.all([
    getSettings(),
    prisma.diningTable.findMany({
      where: { isActive: true, number: { lte: TABLE_COUNT } },
      select: { number: true },
      orderBy: { number: "asc" },
    }),
  ]);
  return (
    <PublicShell>
      <PageHero
        kicker="Commande"
        title="Panier"
        lede="Commande possible sans compte. Aucun paiement en ligne n'est simulé."
      />
      <div className="container-page pb-16">
        <div className="card-brand max-w-xl">
          <CheckoutForm
            dineInEnabled={settings.dineInEnabled}
            pickupEnabled={settings.pickupEnabled}
            deliveryEnabled={settings.deliveryEnabled}
            tables={tables.map((table) => table.number)}
          />
        </div>
      </div>
    </PublicShell>
  );
}
