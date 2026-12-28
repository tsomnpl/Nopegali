import { StaffShell } from "@/components/StaffShell";
import { ReservationStatusButtons } from "@/components/StatusButtons";
import { prisma } from "@/lib/db";
import { statusLabel } from "@/lib/format";
import { requireStaffPage } from "@/lib/session";

export default async function AdminReservationsPage() {
  await requireStaffPage("/admin/reservations");
  const reservations = await prisma.reservation.findMany({ orderBy: [{ date: "asc" }, { time: "asc" }] });
  return (
    <StaffShell>
      <h1 className="font-serif text-4xl">Réservations</h1>
      <div className="mt-6 grid gap-4">
        {reservations.map((reservation) => (
          <article key={reservation.id} className="card">
            <p className="kicker">{reservation.code}</p>
            <h2 className="font-serif text-2xl">
              {reservation.name} · {reservation.partySize} pers.
            </h2>
            <p>
              {reservation.date} {reservation.time} · {reservation.zone} · {statusLabel(reservation.status)}
            </p>
            <p className="text-sm text-muted">{reservation.phone}</p>
            <div className="mt-4">
              <ReservationStatusButtons id={reservation.id} />
            </div>
          </article>
        ))}
      </div>
    </StaffShell>
  );
}
