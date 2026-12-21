"use client";

import { updateOrderStatusAction, markOrderPaidAction } from "@/actions/orders";
import { updateReservationStatusAction } from "@/actions/reservations";
import { closeTableRequestAction } from "@/actions/admin";

export function OrderStatusButtons({ id }: { id: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {["ACCEPTED", "PREPARING", "READY", "SERVED", "COMPLETED", "CANCELLED"].map((status) => (
        <button
          key={status}
          className="btn btn-ghost px-3"
          type="button"
          onClick={() => updateOrderStatusAction(id, status)}
        >
          {status}
        </button>
      ))}
      <button className="btn px-3" type="button" onClick={() => markOrderPaidAction(id)}>
        Encaisser
      </button>
    </div>
  );
}

export function ReservationStatusButtons({ id }: { id: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      {["CONFIRMED", "REFUSED", "SEATED", "CANCELLED", "NO_SHOW"].map((status) => (
        <button
          key={status}
          className="btn btn-ghost px-3"
          type="button"
          onClick={() => updateReservationStatusAction(id, status)}
        >
          {status}
        </button>
      ))}
    </div>
  );
}

export function CloseRequestButton({ id }: { id: string }) {
  return (
    <button className="btn btn-ghost" type="button" onClick={() => closeTableRequestAction(id)}>
      Traité
    </button>
  );
}
