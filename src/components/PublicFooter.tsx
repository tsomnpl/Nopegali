import Link from "next/link";
import { GoldSwoosh } from "./BrandMotifs";
import { Logo } from "./Logo";

export function PublicFooter({
  address,
  city,
  phones,
}: {
  address: string;
  city: string;
  phones: string[];
}) {
  return (
    <footer className="panel-chocolate mt-0">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.2fr_0.8fr_0.8fr]">
        <div>
          <Logo variant="on-dark" size="footer" />
          <div className="mt-4">
            <GoldSwoosh />
          </div>
          <p className="mt-4 max-w-sm text-sm text-cream/80">
            {address}, {city}. Informations à confirmer par le restaurant.
          </p>
        </div>
        <div className="text-sm">
          <p className="kicker mb-3">Maison</p>
          <div className="grid gap-2">
            <Link href="/histoire">Notre histoire</Link>
            <Link href="/menu">Menu</Link>
            <Link href="/galerie">Galerie</Link>
            <Link href="/reservation">Réserver une table</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
        <div className="text-sm">
          <p className="kicker mb-3">Contact</p>
          {phones.map((phone) => (
            <p key={phone}>{phone}</p>
          ))}
          <div className="mt-6 grid gap-2 text-cream/80">
            <Link href="/faq">FAQ</Link>
            <Link href="/evenements">Événements et devis</Link>
            <Link href="/cgv">Conditions générales</Link>
            <Link href="/confidentialite">Confidentialité</Link>
            <Link href="/mentions-legales">Mentions légales</Link>
            <Link href="/equipe/connexion">Espace équipe</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
