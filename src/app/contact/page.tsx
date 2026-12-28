import { PageHero } from "@/components/PageHero";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import { WhatsAppButton } from "@/components/WhatsAppIcon";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";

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
          <div>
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
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="btn" href={maps} target="_blank" rel="noreferrer">
                Itinéraire
              </a>
              <WhatsAppButton href={whatsappLink(settings.whatsapp, "Bonjour Nopégali, j'ai une question.")}>
                Écrire sur WhatsApp
              </WhatsAppButton>
            </div>
          </div>
        </div>
        <ContactForm whatsapp={settings.whatsapp} />
      </div>
    </PublicShell>
  );
}
