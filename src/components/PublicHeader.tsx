"use client";

import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/histoire", label: "Notre histoire" },
  { href: "/menu", label: "Menu" },
  { href: "/galerie", label: "Galerie" },
  { href: "/contact", label: "Contact" },
];

export function PublicHeader({ clerkEnabled = false }: { clerkEnabled?: boolean }) {
  const pathname = usePathname();
  const onHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const overlay = onHero && !scrolled;
  const logoVariant = overlay ? "on-dark" : "on-light";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`site-header ${onHero ? "site-header--hero" : ""} ${scrolled ? "is-scrolled" : ""}`}
    >
      <div className="container-wide flex items-center justify-between gap-4 py-2.5">
        <Logo variant={logoVariant} size="header" />
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`nav-link ${pathname === link.href ? "is-active" : ""}`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/panier" className={`nav-link nav-meta hidden sm:inline ${overlay ? "" : ""}`}>
            Panier
          </Link>
          {clerkEnabled ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Show when="signed-out">
                <Link href="/connexion" className="nav-link nav-meta">
                  Compte
                </Link>
              </Show>
              <Show when="signed-in">
                <Link href="/compte" className="nav-link nav-meta">
                  Compte
                </Link>
                <UserButton />
              </Show>
            </div>
          ) : (
            <Link href="/compte" className="nav-link nav-meta hidden sm:inline">
              Compte
            </Link>
          )}
          <Link href="/reservation" className={`btn ${overlay ? "btn-gold" : ""} px-3`}>
            <span className="hidden sm:inline">Réserver une table</span>
            <span className="sm:hidden">Réserver</span>
          </Link>
          <button
            type="button"
            className="btn btn-ghost px-3 nav-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            Menu
          </button>
        </div>
      </div>
      {open ? (
        <nav id="mobile-nav" className="container-wide grid gap-3 pb-4 lg:hidden" aria-label="Navigation mobile">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
          <Link href="/panier" className="nav-link">
            Panier
          </Link>
          <Link href="/compte" className="nav-link">
            Compte
          </Link>
        </nav>
      ) : null}
    </header>
  );
}
