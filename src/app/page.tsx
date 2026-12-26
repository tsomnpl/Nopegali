import Image from "next/image";
import Link from "next/link";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatPublishedPrices, HERO_IMAGE, PORTION_NOTE, publicDishWhere } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

export default async function HomePage() {
  const settings = await getSettings();
  const [dishes, gallery] = await Promise.all([
    prisma.dish.findMany({
      where: publicDishWhere,
      include: { category: true, variants: { orderBy: { priceCents: "asc" } } },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.galleryItem.findMany({
      where: { published: true, imageUrl: { not: null } },
      orderBy: { sortOrder: "asc" },
    }),
  ]);

  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapQuery)}`;
  const mapEmbed = `https://maps.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const sides = dishes.filter((dish) => dish.category.slug === "accompagnements");
  const plates = dishes.filter((dish) => dish.category.slug !== "accompagnements");

  return (
    <PublicShell>
      {/* 1. Full-bleed dark photographic hero */}
      <section className="home-hero">
        <Image
          src={HERO_IMAGE}
          alt="Photographie culinaire Nopégali"
          fill
          preload
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="home-hero__image"
        />
        <div className="home-hero__shade" />
        <div className="container-wide home-hero__content">
          <div className="home-hero__copy reveal">
            <p className="home-hero__eyebrow">Nopégali Boulevard · Lomé</p>
            <h1 className="home-hero__title">
              Les saveurs <span className="text-gold-bright">d&apos;ici.</span>
              <br />
              L&apos;esprit d&apos;ailleurs.
            </h1>
            <p className="home-hero__lede">
              La pâte, le riz, le foufou et les sauces de la maison, servis dans la chaleur de Nopégali Boulevard.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/menu" className="btn btn-outline-light">
                Découvrir le menu
              </Link>
              <Link href="/reservation" className="btn btn-gold">
                Réserver une table
              </Link>
            </div>
            <a href={maps} target="_blank" rel="noreferrer" className="home-hero__location hover:text-white">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"
                  stroke="#e0ac48"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="9.5" r="2.2" fill="#e0ac48" />
              </svg>
              <span>
                {settings.address}, {settings.city}
              </span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. Pure white editorial split with circular dish crop */}
      <section className="bg-white section-pad-lg">
        <div className="container-page home-split">
          <div className="reveal">
            <h2 className="display text-5xl md:text-6xl">
              Une cuisine
              <br />
              qui se <span className="text-accent">partage.</span>
            </h2>
            <p className="font-serif mt-6 text-2xl leading-snug text-chocolate md:text-3xl">
              Une table au cœur de Lomé.
              <br />
              Des classiques servis avec simplicité.
            </p>
            <p className="lede mt-5">
              Nopégali Boulevard vous accueille au {settings.address}
              {settings.district ? `, ${settings.district}` : ""}. Consultez la carte publiée, réservez en salle
              classique ou en salle VIP, sans créer de compte.
            </p>
            <div className="mt-8">
              <Link href="/histoire" className="btn btn-outline-dark">
                Découvrir la maison
              </Link>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="plate-medallion">
              <Image
                src={HERO_IMAGE}
                alt="Plat fumant servi chez Nopégali Boulevard"
                fill
                sizes="(max-width: 768px) 310px, 470px"
                className="plate-medallion__img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3-step horizontal hairline strip */}
      <div className="step-strip">
        <div className="container-page step-strip__grid">
          <div className="step-strip__item">
            <span className="step-strip__num">01</span>
            <span>Consulter la carte et les tarifs publiés.</span>
          </div>
          <div className="step-strip__item">
            <span className="step-strip__num">02</span>
            <span>Réserver une table ou commander sans compte.</span>
          </div>
          <div className="step-strip__item">
            <span className="step-strip__num">03</span>
            <span>Profiter en salle classique ou en salle VIP.</span>
          </div>
        </div>
      </div>

      {/* 3. Pure white menu showcase */}
      <section className="bg-white section-pad-lg">
        <div className="container-page">
          <div className="home-menu-head">
            <h2 className="display text-5xl md:text-6xl">
              Choisissez <span className="text-accent">vos plats.</span>
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-muted md:text-right">
              Accompagnements, sauces et plats publiés à la carte.
              <br />
              Tarifs en FCFA, accessibles sans compte.
            </p>
          </div>

          <div className="mt-14">
            <p className="kicker mb-5">Accompagnements</p>
            <div className="home-menu-grid">
              {sides.map((dish) => (
                <Link key={dish.id} href={`/menu/${dish.slug}`} className="dish-tile">
                  <span className="dish-tile__cat">Accompagnement</span>
                  <strong className="dish-tile__name">{dish.name}</strong>
                  <span className="dish-tile__rule" aria-hidden="true" />
                  <span className="dish-tile__price">{formatPublishedPrices(dish)}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-12">
            <p className="kicker mb-5">Sauces et plats</p>
            <div className="home-menu-grid">
              {plates.map((dish) => (
                <Link key={dish.id} href={`/menu/${dish.slug}`} className="dish-tile">
                  <span className="dish-tile__cat">Sauce &amp; plat</span>
                  <strong className="dish-tile__name">{dish.name}</strong>
                  <span className="dish-tile__rule" aria-hidden="true" />
                  <span className="dish-tile__price">{formatPublishedPrices(dish)}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-14 text-center">
            <Link href="/menu" className="btn btn-outline-dark">
              Voir tout le menu
            </Link>
            <p className="mx-auto mt-5 max-w-2xl text-xs leading-relaxed text-muted">{PORTION_NOTE}</p>
          </div>
        </div>
      </section>

      {/* 4. Single full-bleed atmospheric dark contrast banner: Classic & VIP rooms */}
      <section className="home-banner">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          sizes="100vw"
          className="home-banner__bg"
          aria-hidden="true"
        />
        <div className="home-banner__shade" />
        <div className="container-page home-banner__content">
          <p className="home-hero__eyebrow">Les espaces · Nopégali Boulevard</p>
          <h2 className="home-hero__title mt-4">
            Salle classique.
            <br />
            Salle VIP.
          </h2>
          <p className="home-hero__lede">
            Nopégali Boulevard reçoit en salle classique et en salle VIP. Indiquez l&apos;espace souhaité directement
            dans votre demande de réservation.
          </p>

          <div className="home-banner__card">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              Deux ambiances au Boulevard
            </p>
            <p className="font-serif mt-2 text-3xl text-chocolate">Salle classique &amp; Salle VIP</p>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              La capacité et les photographies de chaque salle seront ajoutées dès leur validation par le restaurant.
            </p>
          </div>

          <div className="mt-8">
            <Link href="/reservation" className="btn btn-outline-light">
              Réserver une table
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Pure white centered hospitality & gallery section (authentic facts only, no invented reviews) */}
      <section className="border-b border-line bg-white section-pad-lg">
        <div className="container-page">
          <div className="text-center">
            <p className="kicker">L&apos;expérience Nopégali</p>
            <h2 className="display mt-3 text-4xl md:text-5xl">Pourquoi venir chez Nopégali</h2>
          </div>

          <div className="pillars-grid mt-14">
            <article className="pillar-card">
              <span className="step-strip__num">01</span>
              <h3 className="font-serif mt-3 text-3xl text-chocolate">Carte publiée en FCFA</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Trois accompagnements et neuf sauces et plats affichés clairement avec leurs tarifs, consultables à tout
                moment.
              </p>
            </article>

            <article className="pillar-card">
              <span className="step-strip__num">02</span>
              <h3 className="font-serif mt-3 text-3xl text-chocolate">Sans compte obligatoire</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                La consultation du menu, le panier et la demande de réservation restent ouverts à tous les visiteurs sans
                inscription.
              </p>
            </article>

            <article className="pillar-card">
              <span className="step-strip__num">03</span>
              <h3 className="font-serif mt-3 text-3xl text-chocolate">Images de la maison</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {gallery.length
                  ? "Découvrez la photographie culinaire officielle publiée dans notre galerie."
                  : "Les photographies officielles de la maison seront ajoutées au fil des réceptions."}
              </p>
              <Link href="/galerie" className="mt-4 inline-block text-sm font-medium text-brown underline">
                Ouvrir la galerie
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* 6. Pure white 2-column Location & Map */}
      <section className="bg-white section-pad-lg">
        <div className="container-page home-location">
          <div className="map-frame">
            <iframe
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Carte Nopégali Boulevard à Lomé"
            />
          </div>

          <div className="text-center">
            <h2 className="display text-5xl md:text-6xl">
              Votre prochain
              <br />
              <span className="text-accent">repas à Lomé.</span>
            </h2>
            <p className="font-serif mt-7 text-2xl leading-relaxed text-chocolate">
              {settings.address}
              <br />
              {settings.district ? `${settings.district}, ` : ""}
              {settings.city}
            </p>
            <div className="mt-5 grid gap-1 text-base text-ink">
              {settings.phones.map((phone) => (
                <p key={phone}>
                  <a href={`tel:${phone.replace(/\s+/g, "")}`} className="underline">
                    {phone}
                  </a>
                  {!settings.phonesVerified ? <span className="text-xs text-muted"> · à confirmer</span> : null}
                </p>
              ))}
            </div>
            {settings.hoursNote ? <p className="mx-auto mt-3 max-w-sm text-sm text-muted">{settings.hoursNote}</p> : null}
            <div className="mt-8">
              <a className="btn btn-outline-dark" href={maps} target="_blank" rel="noreferrer">
                Obtenir l&apos;itinéraire
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Pure white minimalist centered closing CTA */}
      <section className="home-closing">
        <div className="container-page">
          <h2 className="display text-5xl md:text-7xl">
            Venez à table.
            <br />
            <span className="text-accent">Partagez le goût.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-muted">
            Une table, des accompagnements et nos sauces de la maison.
            <br />
            Envoyez votre demande en quelques instants.
          </p>
          <div className="mt-8">
            <Link href="/reservation" className="btn btn-outline-dark">
              Demander une table
            </Link>
          </div>
        </div>
        <div className="container-wide home-closing__bar">
          <span>Nopégali Boulevard</span>
          <span>Restaurant · {settings.city}</span>
        </div>
      </section>
    </PublicShell>
  );
}
