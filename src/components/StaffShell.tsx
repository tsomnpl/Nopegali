import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAction } from "@/actions/auth";
import { getSession } from "@/lib/session";
import { isStaff, ROLE_LABELS } from "@/lib/roles";
import { Logo } from "./Logo";

const links = [
  { href: "/admin", label: "Tableau de bord" },
  { href: "/admin/commandes", label: "Commandes" },
  { href: "/admin/reservations", label: "Réservations" },
  { href: "/admin/menu", label: "Menu" },
  { href: "/admin/tables", label: "Tables / QR" },
  { href: "/admin/stocks", label: "Stocks" },
  { href: "/admin/clients", label: "Clients" },
  { href: "/admin/contenus", label: "Contenus" },
  { href: "/admin/parametres", label: "Paramètres" },
  { href: "/admin/analyses", label: "Analyses" },
  { href: "/cuisine", label: "Cuisine" },
  { href: "/salle", label: "Salle" },
];

export async function StaffShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !isStaff(session.role)) redirect("/equipe/connexion");

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-line bg-ivory">
        <div className="container-page flex items-center justify-between py-3">
          <Logo compact />
          <p className="text-sm text-muted">
            {session.name} · {ROLE_LABELS[session.role]}
          </p>
          <form action={logoutAction}>
            <button className="btn btn-ghost" type="submit">
              Sortir
            </button>
          </form>
        </div>
        <nav className="container-page flex gap-4 overflow-x-auto pb-3 text-sm">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap text-muted">
              {link.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="container-page py-8">{children}</main>
    </div>
  );
}
