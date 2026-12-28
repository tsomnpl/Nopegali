"use client";

import { useState, useTransition } from "react";
import { cancelOrderAction } from "@/actions/orders";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function cancel() {
    startTransition(async () => {
      const result = await cancelOrderAction(orderId);
      setError(result.error ?? null);
      setConfirming(false);
    });
  }

  return (
    <div>
      {confirming ? (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-chocolate">Annuler cette commande ?</span>
          <button type="button" className="text-link" disabled={pending} onClick={() => setConfirming(false)}>
            Non, garder
          </button>
          <button type="button" className="btn btn-sm" disabled={pending} onClick={cancel}>
            {pending ? "Annulation..." : "Oui, annuler"}
          </button>
        </div>
      ) : (
        <button type="button" className="btn btn-outline-dark" onClick={() => setConfirming(true)}>
          × Annuler ma commande
        </button>
      )}
      {error ? (
        <p className="mt-3 text-sm text-brown" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
