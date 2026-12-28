import Link from "next/link";
import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { isClerkConfigured } from "@/lib/clerk";
import { getSession } from "@/lib/session";
import { isStaff, ROLE_LABELS, STAFF_PAGES } from "@/lib/roles";
import { Logo } from "./Logo";

export async function StaffShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !isStaff(session.role)) redirect("/equipe/connexion");
  const role = session.role;

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-line bg-ivory">
        <div className="container-page flex items-center justify-between py-3">
          <Logo compact />
          <p className="text-sm text-muted">
            {session.name} · {ROLE_LABELS[role]}
          </p>
          <LogoutButton label="Sortir" clerkEnabled={isClerkConfigured()} />
        </div>
        <nav className="container-page flex gap-4 overflow-x-auto pb-3 text-sm">
          {STAFF_PAGES.filter((page) => page.roles.includes(role)).map((link) => (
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
