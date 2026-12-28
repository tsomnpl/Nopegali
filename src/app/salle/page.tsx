import { AutoRefresh } from "@/components/AutoRefresh";
import { StaffShell } from "@/components/StaffShell";
import { CloseRequestButton } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { statusLabel, tableRequestLabel } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";

export default async function FloorPage() {
  await requireStaffPage("/salle");
  const [tables, requests, reservations] = await Promise.all([
    prisma.diningTable.findMany({ orderBy: { number: "asc" } }),
    prisma.tableRequest.findMany({
      where: { status: "OPEN" },
      include: { table: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.reservation.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED"] } },
      orderBy: { time: "asc" },
    }),
  ]);

  return (
    <StaffShell>
      <AutoRefresh />
      <h1 className="font-serif text-4xl">Salle</h1>
      <div className="mt-6 grid gap-3 md:grid-cols-4">
        {tables.map((table) => (
          <div key={table.id} className="card">
            <p className="font-serif text-2xl">{table.label}</p>
            <p>{statusLabel(table.status)}</p>
          </div>
        ))}
      </div>
      <h2 className="font-serif mt-10 text-3xl">Demandes clients</h2>
      <div className="mt-4 grid gap-3">
        {requests.map((request) => (
          <div key={request.id} className="card flex items-center justify-between gap-3">
            <p>
              {request.table.label} · {tableRequestLabel(request.type)}
            </p>
            <CloseRequestButton id={request.id} />
          </div>
        ))}
      </div>
      <h2 className="font-serif mt-10 text-3xl">Réservations à venir</h2>
      <div className="mt-4 grid gap-3">
        {reservations.map((reservation) => (
          <div key={reservation.id} className="card">
            {reservation.time} · {reservation.name} · {reservation.partySize} pers. · {statusLabel(reservation.status)}
          </div>
        ))}
      </div>
    </StaffShell>
  );
}
