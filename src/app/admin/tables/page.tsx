import { StaffShell } from "@/components/StaffShell";
import { prisma } from "@/lib/db";
import { tableQrDataUrl } from "@/lib/qr";
import { requireStaffPage } from "@/lib/session";

export default async function AdminTablesPage() {
  await requireStaffPage("/admin/tables");
  const tables = await prisma.diningTable.findMany({ orderBy: { number: "asc" } });
  const withQr = await Promise.all(
    tables.map(async (table) => ({ ...table, qr: await tableQrDataUrl(table.qrToken) })),
  );

  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Tables et QR Codes</h1>
      <p className="mt-3 text-muted">Chaque QR contient un jeton unique. Un jeton inconnu est rejeté.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {withQr.map((table) => (
          <article key={table.id} className="card">
            <h2 className="font-serif text-2xl">{table.label}</h2>
            <p>
              {table.zone} · {table.capacity} places · {table.status}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={table.qr} alt={`QR ${table.label}`} className="mt-4 h-40 w-40 bg-white p-2" />
            <p className="mt-2 break-all text-xs text-muted">/table/{table.qrToken}</p>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
