"use client";

import Link from "next/link";
import { Show, UserButton } from "@clerk/nextjs";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { Logo } from "./Logo";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/menu", label: "Menu" },
  { href: "/histoire", label: "Notre histoire" },
  { href: "/galerie", label: "Galerie" },
  { href: "/contact", label: "Contact" },
];

export function PublicHeader({ clerkEnabled = false }: { clerkEnabled?: boolean }) {
  const pathname = usePathname();
  const cart = useCart();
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
      <div className="brand-trim" aria-hidden="true" />
      <div className="container-wide flex items-center justify-between gap-3 py-3">
        <Logo variant={logoVariant} size="header" />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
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
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/panier"
            className={`cart-trigger ${pathname === "/panier" ? "is-active" : ""}`}
            aria-label={cart.badgeCount > 0 ? `Panier (${cart.badgeCount})` : "Panier"}
          >
            <span className="cart-trigger__icon-wrap">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 7h12l1.2 12.2A2 2 0 0 1 17.2 21H6.8a2 2 0 0 1-2-1.8L6 7Z" />
                <path d="M9 7V6a3 3 0 0 1 6 0v1" />
              </svg>
              {cart.ready && cart.badgeCount > 0 ? (
                <span
                  key={cart.lastAddedAt}
                  className="cart-trigger__badge"
                  data-testid="cart-badge"
                >
                  {cart.badgeCount}
                </span>
              ) : null}
            </span>
            <span className="hidden text-sm font-medium sm:inline">Panier</span>
          </Link>

          {clerkEnabled ? (
            <div className="hidden items-center gap-3 sm:flex">
              <Show when="signed-out">
                <Link href="/connexion" className="nav-link">
                  Connexion
                </Link>
              </Show>
              <Show when="signed-in">
                <Link href="/espace" className="nav-link">
                  Mon compte
                </Link>
                <UserButton />
              </Show>
            </div>
          ) : (
            <Link href="/connexion" className="nav-link hidden sm:inline">
              Connexion
            </Link>
          )}
          <Link href="/reservation" className="btn btn-gold header-cta">
            <span className="hidden sm:inline">Réserver une table</span>
            <span className="sm:hidden">Réserver</span>
          </Link>
          <button
            type="button"
            className="btn btn-ghost nav-toggle"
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
          <Link href="/panier" className="nav-link" onClick={() => setOpen(false)}>
            Panier {cart.ready && cart.badgeCount > 0 ? `(${cart.badgeCount})` : ""}
          </Link>
          {clerkEnabled ? (
            <>
              <Show when="signed-out">
                <Link href="/connexion" className="nav-link" onClick={() => setOpen(false)}>
                  Connexion
                </Link>
              </Show>
              <Show when="signed-in">
                <Link href="/espace" className="nav-link" onClick={() => setOpen(false)}>
                  Mon compte
                </Link>
              </Show>
            </>
          ) : (
            <Link href="/connexion" className="nav-link" onClick={() => setOpen(false)}>
              Connexion
            </Link>
          )}
        </nav>
      ) : null}
    </header>
  );
}
