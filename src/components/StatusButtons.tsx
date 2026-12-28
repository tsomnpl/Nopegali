"use client";

import { useState, useTransition } from "react";
import { markDrinksReadyAction, markOrderPaidAction, updateOrderStatusAction } from "@/actions/orders";
import { updateReservationStatusAction } from "@/actions/reservations";
import { closeTableRequestAction, setTicketStatusAction } from "@/actions/admin";
import { statusLabel } from "@/lib/format";
import { canCollectPayment, orderStatusesFor } from "@/lib/roles";

const ORDER_ACTIONS: Record<string, string> = {
  ACCEPTED: "Accepter",
  PREPARING: "En préparation",
  READY: "Prête",
  SERVED: "Servie",
  COMPLETED: "Terminer",
  CANCELLED: "Annuler",
};

function useStaffAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  function run(action: () => Promise<{ error?: string }>) {
    startTransition(async () => {
      const result = await action();
      setError(result.error ?? null);
    });
  }
  return { pending, error, run };
}

export function OrderStatusButtons({
  id,
  status,
  role,
  unpaid = false,
}: {
  id: string;
  status: string;
  role: string;
  unpaid?: boolean;
}) {
  const { pending, error, run } = useStaffAction();
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {orderStatusesFor(role)
          .filter((next) => next !== status)
          .map((next) => (
            <button
              key={next}
              className="btn btn-ghost btn-sm"
              type="button"
              disabled={pending}
              onClick={() => {
                if (next === "CANCELLED" && !window.confirm("Annuler cette commande ?")) return;
                run(() => updateOrderStatusAction(id, next));
              }}
            >
              {ORDER_ACTIONS[next]}
            </button>
          ))}
        {unpaid && canCollectPayment(role) ? (
          <button className="btn btn-sm" type="button" disabled={pending} onClick={() => run(() => markOrderPaidAction(id))}>
            Encaisser
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="mt-2 text-sm text-brown" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const NEXT_STEP: Record<string, { status: string; label: string }> = {
  PENDING: { status: "PREPARING", label: "Commencer" },
  ACCEPTED: { status: "READY", label: "C'est prêt" },
  PREPARING: { status: "READY", label: "C'est prêt" },
  READY: { status: "SERVED", label: "Remise au client" },
  SERVED: { status: "COMPLETED", label: "Terminer" },
};

/** Une seule grande action par commande, pour les écrans utilisés en plein service. */
export function NextStepButtons({
  id,
  status,
  role,
  unpaid,
}: {
  id: string;
  status: string;
  role: string;
  unpaid: boolean;
}) {
  const { pending, error, run } = useStaffAction();
  const next = NEXT_STEP[status];
  const collect = unpaid && status === "SERVED" && canCollectPayment(role);
  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-3">
        {collect ? (
          <button className="btn btn-gold flex-1" type="button" disabled={pending} onClick={() => run(() => markOrderPaidAction(id))}>
            Encaisser
          </button>
        ) : next && orderStatusesFor(role).includes(next.status) ? (
          <button
            className="btn btn-gold flex-1"
            type="button"
            disabled={pending}
            onClick={() => run(() => updateOrderStatusAction(id, next.status))}
          >
            {next.label}
          </button>
        ) : null}
        {status === "PENDING" ? (
          <button
            className="text-link"
            type="button"
            disabled={pending}
            onClick={() => {
              if (window.confirm("Annuler cette commande ?")) run(() => updateOrderStatusAction(id, "CANCELLED"));
            }}
          >
            Annuler
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="mt-2 text-sm text-brown" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TicketStatusButton({ id, done }: { id: string; done: boolean }) {
  const { pending, error, run } = useStaffAction();
  return (
    <>
      <button
        className={done ? "text-link" : "btn"}
        type="button"
        disabled={pending}
        onClick={() => run(() => setTicketStatusAction(id, done ? "NEW" : "DONE"))}
      >
        {done ? "Rouvrir" : "Marquer comme traité"}
      </button>
      {error ? (
        <p className="text-sm text-brown" role="alert">
          {error}
        </p>
      ) : null}
    </>
  );
}

export function DrinksReadyButton({ id }: { id: string }) {
  const { pending, error, run } = useStaffAction();
  return (
    <div>
      <button className="btn btn-gold" type="button" disabled={pending} onClick={() => run(() => markDrinksReadyAction(id))}>
        Boissons prêtes
      </button>
      {error ? (
        <p className="mt-2 text-sm text-brown" role="alert">
          {error}
        </p>
      ) : null}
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
          {statusLabel(status)}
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
