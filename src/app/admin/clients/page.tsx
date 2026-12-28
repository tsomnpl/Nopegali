import { StaffShell } from "@/components/StaffShell";
import { prisma } from "@/lib/db";
import { requireStaffPage } from "@/lib/session";

export default async function AdminClientsPage() {
  await requireStaffPage("/admin/clients");
  const clients = await prisma.user.findMany({
    where: { role: "CUSTOMER" },
    include: { loyalty: true, orders: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Clients</h1>
      <div className="mt-6 grid gap-3">
        {clients.map((client) => (
          <article key={client.id} className="card">
            <h2 className="font-serif text-2xl">{client.name}</h2>
            <p className="text-sm text-muted">
              {client.email} · {client.orders.length} commande(s) · {client.loyalty?.points ?? 0} points
            </p>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
