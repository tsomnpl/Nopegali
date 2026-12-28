import { redirect } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";
import { isClerkConfigured } from "@/lib/clerk";
import { getSession } from "@/lib/session";
import { isStaff, ROLE_LABELS, STAFF_PAGES } from "@/lib/roles";
import { LiveAlerts } from "./LiveAlerts";
import { Logo } from "./Logo";
import { StaffNav } from "./StaffNav";

export async function StaffShell({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session || !isStaff(session.role)) redirect("/equipe/connexion");
  const role = session.role;

  const links = STAFF_PAGES.filter((page) => page.roles.includes(role)).map(({ href, label }) => ({ href, label }));

  return (
    <div className="min-h-screen bg-cream">
      <header className="staff-header">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
          <Logo compact variant="on-dark" />
          <p className="order-last w-full text-sm text-white/75 sm:order-none sm:w-auto">
            {session.name} · {ROLE_LABELS[role]}
          </p>
          <div className="flex items-center gap-2">
            <LiveAlerts userId={session.id} />
            <LogoutButton label="Sortir" clerkEnabled={isClerkConfigured()} />
          </div>
        </div>
        {links.length > 1 ? <StaffNav links={links} /> : null}
      </header>
      <main className="container-page py-8">{children}</main>
    </div>
  );
}
