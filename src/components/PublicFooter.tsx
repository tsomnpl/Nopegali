import Link from "next/link";
import { Logo } from "./Logo";
import { WhatsAppIcon } from "./WhatsAppIcon";

export function PublicFooter({
  address,
  district,
  city,
  phones,
  phonesVerified = false,
  demoMode = false,
  whatsappHref,
}: {
  address: string;
  district?: string | null;
  city: string;
  phones: string[];
  phonesVerified?: boolean;
  demoMode?: boolean;
  whatsappHref: string | null;
}) {
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="site-footer__grid">
          <div>
            <Logo variant="on-dark" size="footer" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/75">
              Les saveurs d&apos;ici et d&apos;ailleurs.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {address}
              <br />
              {district ? `${district}, ` : ""}
              {city}
            </p>
            <div className="mt-4 grid gap-1 text-sm text-white/75">
              {phones.map((phone) => (
                <p key={phone}>
                  {phone}
                  {!phonesVerified ? " · à confirmer" : ""}
                </p>
              ))}
              {whatsappHref ? (
                <a href={whatsappHref} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-white">
                  <WhatsAppIcon /> Écrire sur WhatsApp
                </a>
              ) : null}
            </div>
          </div>

          <div>
            <p className="site-footer__heading">À table</p>
            <div className="site-footer__links">
              <Link href="/menu">Notre menu</Link>
              <Link href="/menu?categorie=accompagnements">Accompagnements</Link>
              <Link href="/menu?categorie=sauces-et-plats">Sauces et plats</Link>
              <Link href="/panier">Panier</Link>
              <Link href="/reservation">Réserver une table</Link>
            </div>
          </div>

          <div>
            <p className="site-footer__heading">Nous visiter</p>
            <div className="site-footer__links">
              <Link href="/contact">Contact &amp; accès</Link>
              <Link href="/faq">Questions fréquentes</Link>
              <Link href="/evenements">Événements et devis</Link>
            </div>
          </div>

          <div>
            <p className="site-footer__heading">Découvrir</p>
            <div className="site-footer__links">
              <Link href="/histoire">Notre histoire</Link>
              <Link href="/galerie">Galerie</Link>
              <Link href="/connexion">Connexion</Link>
              <Link href="/espace">Mon compte</Link>
            </div>
          </div>

          <div>
            <p className="site-footer__heading">Informations</p>
            <div className="site-footer__links">
              <Link href="/confidentialite">Confidentialité</Link>
              <Link href="/cgv">Conditions générales</Link>
              <Link href="/mentions-legales">Mentions légales</Link>
              <Link href="/equipe/connexion">Espace équipe</Link>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <span>Nopégali Boulevard · Restaurant · {city}</span>
          {demoMode ? (
            <span>
              Horaires, téléphones et correspondance des tarifs avec les portions restent à confirmer par le restaurant.
            </span>
          ) : null}
        </div>
      </div>
      <div className="brand-trim" aria-hidden="true" />
    </footer>
  );
}
