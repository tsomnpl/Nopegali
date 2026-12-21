import Image from "next/image";
import Link from "next/link";
import { BrandKicker, GoldSwoosh } from "@/components/BrandMotifs";
import { PublicShell } from "@/components/PublicShell";
import { prisma } from "@/lib/db";
import { formatPublishedPrices, HERO_IMAGE, PORTION_NOTE, publicDishWhere } from "@/lib/menu";
import { getSettings } from "@/lib/settings";

export default async function HomePage() {
  const settings = await getSettings();
  const [categories, dishes, gallery] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true, dishes: { some: publicDishWhere } },
      orderBy: { sortOrder: "asc" },
    }),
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
  const sides = dishes.filter((dish) => dish.category.slug === "accompagnements");
  const plates = dishes.filter((dish) => dish.category.slug !== "accompagnements");

  return (
    <PublicShell>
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
            <BrandKicker>Nopégali Boulevard · Lomé</BrandKicker>
            <h1 className="display home-hero__title">NOPÉGALI</h1>
            <p className="home-hero__signature">Les saveurs d&apos;ici et d&apos;ailleurs</p>
            <GoldSwoosh className="mt-5" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/menu" className="btn btn-gold">
                Découvrir notre menu
              </Link>
              <Link href="/reservation" className="btn btn-line">
                Réserver une table
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad-lg">
        <div className="container-page home-intro">
          <div>
            <BrandKicker>La maison</BrandKicker>
            <h2 className="display mt-4 text-5xl md:text-7xl">Une table à Lomé</h2>
          </div>
          <div className="reveal">
            <GoldSwoosh />
            <p className="lede mt-6">
              Nopégali Boulevard reçoit au 173, Boulevard du 13-Janvier. La carte publiée commence par les
              accompagnements, les sauces et les plats transcrits depuis la page TikTok du restaurant.
            </p>
            <Link href="/histoire" className="btn btn-ghost mt-8">
              Notre histoire
            </Link>
          </div>
        </div>
      </section>

      <section className="panel-chocolate section-pad-lg">
        <div className="container-page">
          <div className="home-section-head">
            <div>
              <BrandKicker>Carte</BrandKicker>
              <h2 className="display mt-4 text-5xl text-cream md:text-6xl">Les spécialités publiées</h2>
            </div>
            <Link href="/menu" className="btn btn-line">
              Voir toute la carte
            </Link>
          </div>
          <div className="specialty-layout mt-12">
            <article className="specialty-feature">
              <p className="kicker">Accompagnements</p>
              <h3 className="font-serif mt-3 text-4xl text-cream md:text-5xl">La pâte, le riz, le foufou</h3>
              <ul className="specialty-list">
                {sides.map((dish) => (
                  <li key={dish.id}>
                    <Link href={`/menu/${dish.slug}`}>{dish.name}</Link>
                    <span>{formatPublishedPrices(dish)}</span>
                  </li>
                ))}
              </ul>
            </article>
            <div className="specialty-grid">
              {plates.slice(0, 6).map((dish, index) => (
                <Link key={dish.id} href={`/menu/${dish.slug}`} className={`specialty-tile specialty-tile--${index + 1}`}>
                  <span className="kicker">{dish.category.name}</span>
                  <strong className="font-serif">{dish.name}</strong>
                  <span>{formatPublishedPrices(dish)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad-lg">
        <div className="container-page">
          <div className="home-section-head">
            <div>
              <BrandKicker>Menu</BrandKicker>
              <h2 className="display mt-4 text-5xl md:text-6xl">La carte</h2>
            </div>
            <Link href="/menu" className="btn">
              Ouvrir le menu
            </Link>
          </div>
          <p className="lede mt-5">{PORTION_NOTE}</p>
          <div className="carte mt-10">
            {categories.map((category) => (
              <section key={category.id} className="carte__group">
                <h3 className="font-serif text-3xl">{category.name}</h3>
                <ul>
                  {dishes
                    .filter((dish) => dish.categoryId === category.id)
                    .map((dish) => (
                      <li key={dish.id}>
                        <Link href={`/menu/${dish.slug}`}>{dish.name}</Link>
                        <span>{formatPublishedPrices(dish)}</span>
                      </li>
                    ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ivory section-pad-lg">
        <div className="container-page home-experience">
          <div>
            <BrandKicker>Expérience</BrandKicker>
            <h2 className="display mt-4 text-5xl md:text-6xl">Venir, choisir, s&apos;installer</h2>
          </div>
          <ol className="experience-steps">
            <li>
              <span>01</span>
              <div>
                <h3 className="font-serif text-3xl">Consulter la carte</h3>
                <p>Le menu public reste ouvert sans compte. Les tarifs publiés sont ceux enregistrés dans l&apos;administration.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3 className="font-serif text-3xl">Réserver une table</h3>
                <p>La demande de réservation est ouverte aux visiteurs. Elle reste en attente jusqu&apos;à confirmation par l&apos;équipe.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3 className="font-serif text-3xl">Commander</h3>
                <p>La commande est possible sans créer de compte. Le paiement en ligne n&apos;est pas activé.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section-pad-lg">
        <div className="container-page">
          <BrandKicker>Les espaces</BrandKicker>
          <h2 className="display mt-4 text-5xl md:text-6xl">Salle classique et salle VIP</h2>
          <p className="lede mt-5">
            Les premières recherches distinguent un espace de restauration classique et une salle VIP climatisée.
            Ces espaces, leur capacité et leurs photographies restent à valider par le restaurant.
          </p>
          <div className="rooms mt-10">
            <article>
              <p className="kicker">01</p>
              <h3 className="font-serif mt-3 text-4xl">Salle classique</h3>
              <p className="mt-4 text-muted">Espace de restauration mentionné dans les recherches. Informations officielles à confirmer.</p>
            </article>
            <article>
              <p className="kicker">02</p>
              <h3 className="font-serif mt-3 text-4xl">Salle VIP</h3>
              <p className="mt-4 text-muted">Salle climatisée mentionnée dans les recherches. Photographie officielle encore attendue.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="panel-chocolate section-pad-lg">
        <div className="container-page">
          <div className="home-section-head">
            <div>
              <BrandKicker>Galerie</BrandKicker>
              <h2 className="display mt-4 text-5xl text-cream md:text-6xl">Les images de la maison</h2>
            </div>
            <Link href="/galerie" className="btn btn-line">
              Ouvrir la galerie
            </Link>
          </div>
          {gallery.length ? (
            <div className="gallery-editorial mt-10">
              {gallery.map((item) => (
                <figure key={item.id} className="gallery-editorial__item">
                  <Image
                    src={item.imageUrl ?? HERO_IMAGE}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 70vw"
                    className="object-cover"
                  />
                  <figcaption>
                    <span className="kicker">{item.kind}</span>
                    <strong className="font-serif">{item.title}</strong>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <p className="lede mt-6">Les photographies officielles seront publiées après réception.</p>
          )}
        </div>
      </section>

      <section className="section-pad-lg">
        <div className="container-page home-reserve">
          <div>
            <BrandKicker>Réservation</BrandKicker>
            <h2 className="display mt-4 text-5xl md:text-6xl">Réserver une table</h2>
            <p className="lede mt-5">
              Indiquez la date, l&apos;heure et le nombre de personnes. La réservation ne demande pas de compte et reste en attente de confirmation.
            </p>
          </div>
          <Link href="/reservation" className="btn btn-gold">
            Réserver une table
          </Link>
        </div>
      </section>

      <section className="bg-ivory section-pad-lg">
        <div className="container-page home-visit">
          <div>
            <BrandKicker>Venir</BrandKicker>
            <h2 className="display mt-4 text-5xl">Lomé, Boulevard</h2>
            <GoldSwoosh className="mt-5" />
            <p className="mt-6">
              {settings.address}
              <br />
              {settings.district}, {settings.city}
            </p>
            <p className="lede mt-4">{settings.hoursNote}</p>
            <div className="mt-6 grid gap-1">
              {settings.phones.map((phone) => (
                <p key={phone}>
                  {phone}
                  {!settings.phonesVerified ? " · à confirmer" : ""}
                </p>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-3 self-end">
            <a className="btn" href={maps} target="_blank" rel="noreferrer">
              Itinéraire
            </a>
            <Link href="/contact" className="btn btn-ghost">
              Contact
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
