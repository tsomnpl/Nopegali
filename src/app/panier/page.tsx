import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { CheckoutForm } from "@/components/CheckoutForm";
import { getSettings } from "@/lib/settings";

export default async function CartPage() {
  const settings = await getSettings();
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
          />
        </div>
      </div>
    </PublicShell>
  );
}
