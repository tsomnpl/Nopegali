import { PageHero } from "@/components/PageHero";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { ReservationForm } from "@/components/ReservationForm";

export default function ReservationPage() {
  return (
    <PublicShell>
      <PageHero
        kicker="Réservation"
        title="Réserver une table"
        lede="La demande est contrôlée selon la capacité des tables. Elle reste en attente jusqu'à confirmation par l'équipe."
        tone="chocolate"
      />
      <div className="container-page grid items-start gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr]">
        <PhotoSlot
          frame="portrait"
          expect="Table dressée pour le service"
          note="Photographie officielle d'une table Nopégali, salle classique ou VIP."
        />
        <ReservationForm />
      </div>
    </PublicShell>
  );
}
