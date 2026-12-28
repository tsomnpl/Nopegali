import { removeTeamMemberAction } from "@/actions/team";
import { StaffShell } from "@/components/StaffShell";
import { TeamForm } from "@/components/TeamForm";
import { parseAdminEmails } from "@/lib/admin-emails";
import { isClerkConfigured } from "@/lib/clerk";
import { prisma } from "@/lib/db";
import { ASSIGNABLE_ROLES, ROLE_LABELS, type Role } from "@/lib/roles";
import { requireStaffPage } from "@/lib/session";

export default async function AdminTeamPage() {
  await requireStaffPage("/admin/equipe");
  const members = await prisma.user.findMany({
    where: {
      role: { in: [...ASSIGNABLE_ROLES] },
      // Les comptes de démonstration ne peuvent pas se connecter avec Clerk.
      ...(isClerkConfigured() ? { email: { not: { endsWith: "@nopegali.demo" } } } : {}),
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Équipe</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Donnez un accès à une adresse e-mail. La personne se connecte ensuite avec cette adresse, par exemple avec Google,
        et arrive directement dans son espace.
      </p>
      <TeamForm />
      <div className="mt-8 grid gap-3">
        {parseAdminEmails().map((email) => (
          <div key={email} className="card">
            <p className="font-medium">{email}</p>
            <p className="text-sm text-muted">{ROLE_LABELS.ADMIN} · voit tout</p>
          </div>
        ))}
        {members.map((member) => (
          <div key={member.id} className="card flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{member.email}</p>
              <p className="text-sm text-muted">
                {ROLE_LABELS[member.role as Role]}
                {member.name ? ` · ${member.name}` : " · pas encore connecté"}
              </p>
            </div>
            <form action={removeTeamMemberAction}>
              <input type="hidden" name="id" value={member.id} />
              <button className="btn btn-ghost btn-sm" type="submit">
                × Retirer l&apos;accès
              </button>
            </form>
          </div>
        ))}
      </div>
    </StaffShell>
  );
}
