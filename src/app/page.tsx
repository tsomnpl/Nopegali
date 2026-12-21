import Link from "next/link";
import { BrandKicker, GoldSwoosh } from "@/components/BrandMotifs";
import { DishCard } from "@/components/DishCard";
import { PhotoSlot } from "@/components/PhotoSlot";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatFcfa } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export default async function HomePage() {
  const settings = await getSettings();
  const [popular, daily] = await Promise.all([
    prisma.dish.findMany({
      where: { isPopular: true, isAvailable: true },
      include: { category: true },
      take: 3,
    }),
    prisma.dish.findFirst({
      where: { isDailySpecial: true, isAvailable: true },
      include: { category: true },
    }),
  ]);

  return (
    <PublicShell>
      <section className="panel-chocolate">
        <div className="container-wide grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div className="reveal">
            <BrandKicker>Nopégali Boulevard · Lomé</BrandKicker>
            <h1 className="display mt-5 text-6xl text-cream md:text-8xl">NOPÉGALI</h1>
            <p className="font-serif mt-4 text-3xl italic text-gold-soft md:text-4xl" style={{ color: "var(--gold-soft)" }}>
              Les saveurs d&apos;ici et d&apos;ailleurs
            </p>
            <GoldSwoosh className="mt-5" />
            <p className="lede mt-6">{settings.aboutShort}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className="btn btn-gold">
                Découvrir notre menu
              </Link>
              <Link href="/reservation" className="btn btn-line">
                Réserver une table
              </Link>
            </div>
          </div>
          <div className="reveal reveal-delay-2">
            <PhotoSlot
              frame="hero"
              expect="Plat signature, vue gastronomique"
              note="Photographie culinaire officielle du restaurant. Cadrage généreux, lumière chaude, sans image générique."
            />
          </div>
        </div>
      </section>

      <section className="section-pad-lg">
        <div className="container-page grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <PhotoSlot
            frame="portrait"
            expect="Façade ou salle Boulevard"
            note="Photographie officielle de l'établissement : façade, entrée ou salle. Format portrait."
          />
          <div className="reveal">
            <BrandKicker>La maison</BrandKicker>
            <h2 className="display mt-4 text-5xl md:text-6xl">Une table entre ici et ailleurs</h2>
            <GoldSwoosh className="mt-5" />
            <p className="lede mt-6">{settings.history}</p>
            <p className="lede mt-4">{settings.valuesText}</p>
            <Link href="/histoire" className="btn mt-8">
              Notre histoire
            </Link>
          </div>
        </div>
      </section>

      <section className="panel-chocolate section-pad-lg">
        <div className="container-page">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <BrandKicker>Carte</BrandKicker>
              <h2 className="display mt-4 text-5xl text-cream md:text-6xl">Nos spécialités</h2>
            </div>
            <Link href="/menu" className="btn btn-line">
              Voir toute la carte
            </Link>
          </div>
          {daily ? (
            <p className="mt-6 text-cream/80">
              Aujourd&apos;hui : {daily.name} · {formatFcfa(daily.priceCents)}
              {!daily.priceConfirmed ? " · non confirmé" : ""}
            </p>
          ) : null}
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {popular.map((dish) => (
              <DishCard key={dish.id} dish={dish} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-pad-lg">
        <div className="container-page">
          <BrandKicker>Les espaces</BrandKicker>
          <h2 className="display mt-4 text-5xl md:text-6xl">Le maquis et la salle VIP</h2>
          <p className="lede mt-5">
            Les premières recherches distinguent un espace de restauration classique et une salle VIP climatisée.
            Les photographies officielles seront publiées après réception.
          </p>
          <div className="mt-10 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <PhotoSlot
              frame="wide"
              expect="Maquis ou salle classique"
              note="Grande photographie de l'espace de restauration classique, tables dressées, lumière du lieu."
            />
            <PhotoSlot
              frame="portrait"
              expect="Salle VIP climatisée"
              note="Photographie officielle de la salle VIP. Format vertical, ambiance du lieu."
            />
          </div>
        </div>
      </section>

      <section className="bg-ivory section-pad-lg">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div>
            <BrandKicker>Venir</BrandKicker>
            <h2 className="display mt-4 text-5xl">Horaires et coordonnées</h2>
            <GoldSwoosh className="mt-5" />
            <p className="lede mt-6">{settings.hoursNote}</p>
            <p className="mt-4">
              {settings.address}, {settings.district}, {settings.city}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/reservation" className="btn">
                Réserver une table
              </Link>
              <Link href="/contact" className="btn btn-ghost">
                Contact
              </Link>
            </div>
          </div>
          <div className="grid gap-5">
            <PhotoSlot
              frame="card"
              expect="Table dressée ou détail de salle"
              note="Photographie d'ambiance pour la section expérience client."
            />
            <div className="card-brand">
              <p className="kicker">Galerie</p>
              <h3 className="font-serif mt-2 text-3xl">Les images de la maison</h3>
              <p className="mt-3 text-muted">
                La galerie attend les photographies officielles des plats, de la salle et de la façade.
              </p>
              <Link href="/galerie" className="btn btn-ghost mt-5">
                Ouvrir la galerie
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
