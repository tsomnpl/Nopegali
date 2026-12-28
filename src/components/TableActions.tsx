"use client";

import { useEffect, useState } from "react";
import { createTableRequestAction } from "@/actions/admin";
import { useCart } from "./CartProvider";

export function TableActions({
  token,
  tableLabel,
  tableNumber,
}: {
  token: string;
  tableLabel: string;
  tableNumber: number;
}) {
  const cart = useCart();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    cart.setTable(token, tableNumber);
  }, [cart, token, tableNumber]);

  async function request(type: string) {
    const result = await createTableRequestAction(token, type);
    setMessage(result.error ?? "Demande envoyée à la salle.");
  }

  return (
    <div className="card grid gap-3">
      <p>
        Table identifiée : <strong>{tableLabel}</strong>
      </p>
      <div className="flex flex-wrap gap-2">
        <button className="btn" type="button" onClick={() => request("WAITER")}>
          Appeler le serveur
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => request("WATER")}>
          Demander de l&apos;eau
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => request("BILL")}>
          Demander l&apos;addition
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => request("ASSISTANCE")}>
          Assistance
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </div>
  );
}
