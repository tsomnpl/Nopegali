import { StaffShell } from "@/components/StaffShell";
import { prisma } from "@/lib/db";
import { formatFcfa } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";

export default async function AdminAnalyticsPage() {
  await requireStaffPage("/admin/analyses");
  const orders = await prisma.order.findMany();
  const paid = orders.filter((o) => o.paymentStatus === "PAID");
  const revenue = paid.reduce((sum, o) => sum + o.totalCents, 0);
  const avg = paid.length ? Math.round(revenue / paid.length) : 0;
  const cancelled = orders.filter((o) => o.status === "CANCELLED").length;

  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Analyses</h1>
      <p className="mt-3 text-muted">Indicateurs calculés uniquement à partir des opérations enregistrées.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="card">
          <p className="label">Commandes</p>
          <p className="font-serif text-4xl">{orders.length}</p>
        </div>
        <div className="card">
          <p className="label">Panier moyen encaissé</p>
          <p className="font-serif text-3xl">{formatFcfa(avg)}</p>
        </div>
        <div className="card">
          <p className="label">Annulations</p>
          <p className="font-serif text-4xl">{cancelled}</p>
        </div>
      </div>
    </StaffShell>
  );
}
