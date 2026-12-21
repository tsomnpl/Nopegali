import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { EventQuoteForm } from "@/components/EventQuoteForm";

export default function EventsPage() {
  return (
    <PublicShell>
      <PageHero
        kicker="Réceptions"
        title="Événements et traiteur"
        lede="Demande de devis uniquement. Aucun tarif événementiel n'est publié tant que le restaurant ne l'a pas validé."
      />
      <div className="container-page pb-16">
        <EventQuoteForm />
      </div>
    </PublicShell>
  );
}
