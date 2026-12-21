import { PageHero } from "@/components/PageHero";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import { getSettings } from "@/lib/settings";

export default async function ContactPage() {
  const settings = await getSettings();
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapQuery)}`;
  return (
    <PublicShell>
      <PageHero
        kicker="Contact"
        title="Nous trouver"
        lede="Les téléphones et horaires restent à confirmer par le restaurant."
      />
      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[0.95fr_1.05fr]">
        <div>
          <PhotoSlot
            frame="wide"
            expect="Façade et accès Boulevard"
            note="Photographie officielle de l'entrée, utile pour situer le restaurant près de Média+."
          />
          <div className="mt-6">
            <p>{settings.address}</p>
            <p>
              {settings.district}, {settings.city}
            </p>
            <div className="mt-4">
              {settings.phones.map((phone) => (
                <p key={phone}>
                  {phone}
                  {!settings.phonesVerified ? " · à confirmer" : ""}
                </p>
              ))}
            </div>
            {settings.instagram ? <p className="mt-2">Instagram : {settings.instagram}</p> : null}
            <p className="mt-4 text-muted">{settings.hoursNote}</p>
            <a className="btn mt-6" href={maps} target="_blank" rel="noreferrer">
              Itinéraire
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </PublicShell>
  );
}
