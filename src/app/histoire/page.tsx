import { BrandKicker, GoldSwoosh } from "@/components/BrandMotifs";
import { PageHero } from "@/components/PageHero";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { getSettings } from "@/lib/settings";

export default async function HistoryPage() {
  const settings = await getSettings();
  return (
    <PublicShell>
      <PageHero
        kicker="Maison"
        title="Notre histoire"
        lede="Le récit officiel sera publié après validation. En attendant, la page garde la structure éditoriale de la maison."
      />
      <section className="section-pad">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <BrandKicker>Présentation</BrandKicker>
            <h2 className="display mt-4 text-4xl md:text-5xl">Nopégali Boulevard</h2>
            <GoldSwoosh className="mt-4" />
            <p className="lede mt-6">{settings.aboutShort}</p>
          </div>
          <PhotoSlot
            frame="portrait"
            expect="Portrait de la maison"
            note="Photographie officielle : équipe, salle ou détail architectural du Boulevard."
          />
        </div>
      </section>
      <section className="panel-chocolate section-pad">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <BrandKicker>Histoire</BrandKicker>
            <h2 className="display mt-4 text-4xl text-cream">Le récit de la maison</h2>
            <p className="lede mt-6">{settings.history}</p>
          </div>
          <div>
            <BrandKicker>Valeurs</BrandKicker>
            <h2 className="display mt-4 text-4xl text-cream">Accueil et clarté</h2>
            <p className="lede mt-6">{settings.valuesText}</p>
          </div>
        </div>
      </section>
      <section className="section-pad">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <PhotoSlot
            frame="wide"
            expect="Geste culinaire"
            note="Photographie officielle d'un geste de cuisine ou d'un dressage, sans plat inventé."
          />
          <div>
            <BrandKicker>Philosophie</BrandKicker>
            <h2 className="display mt-4 text-4xl md:text-5xl">Ici et d&apos;ailleurs</h2>
            <p className="lede mt-6">{settings.philosophy}</p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
