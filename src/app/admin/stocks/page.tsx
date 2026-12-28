import { StaffShell } from "@/components/StaffShell";
import { adjustStockAction } from "@/actions/admin";
import { prisma } from "@/lib/db";
import { requireStaffPage } from "@/lib/session";

export default async function AdminStockPage() {
  await requireStaffPage("/admin/stocks");
  const items = await prisma.inventoryItem.findMany({ orderBy: { name: "asc" } });
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Stocks</h1>
      <p className="mt-3 text-muted">Quantités initiales à zéro : le restaurant doit saisir l&apos;inventaire réel.</p>
      <div className="mt-6 grid gap-4">
        {items.map((item) => (
          <form key={item.id} action={adjustStockAction} className="card grid gap-3 md:grid-cols-4">
            <input type="hidden" name="id" value={item.id} />
            <div>
              <p className="font-serif text-2xl">{item.name}</p>
              <p>
                {item.quantity} {item.unit}
                {item.quantity <= item.alertAt ? " · seuil d'alerte" : ""}
              </p>
            </div>
            <input className="input" name="delta" type="number" step="0.1" placeholder="Entrée / sortie" required />
            <input className="input" name="reason" placeholder="Motif" />
            <button className="btn" type="submit">
              Ajuster
            </button>
          </form>
        ))}
      </div>
    </StaffShell>
  );
}
