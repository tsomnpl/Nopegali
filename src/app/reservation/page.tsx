import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { ReservationForm } from "@/components/ReservationForm";

export default function ReservationPage() {
  return (
    <PublicShell>
      <PageHero
        kicker="Réservation"
        title="Réserver une table"
        lede="La demande est ouverte sans compte. Elle reste en attente jusqu'à confirmation par l'équipe."
        tone="chocolate"
      />
      <div className="container-page grid items-start gap-10 py-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="kicker">Sans compte</p>
          <h2 className="font-serif mt-3 text-4xl">Une demande, puis une confirmation</h2>
          <p className="lede mt-4">
            Indiquez vos coordonnées, la date et l&apos;espace souhaité. L&apos;équipe confirme ensuite la disponibilité.
          </p>
        </div>
        <ReservationForm />
      </div>
    </PublicShell>
  );
}
