"use client";

import { useActionState } from "react";
import { saveTeamMemberAction, type TeamFormState } from "@/actions/team";
import { ASSIGNABLE_ROLES, ROLE_LABELS } from "@/lib/roles";

const ROLE_HINTS: Record<(typeof ASSIGNABLE_ROLES)[number], string> = {
  COOK: "voit les plats à préparer",
  BAR: "voit les boissons à servir",
  MANAGER: "voit tout, sauf cette page",
  WAITER: "voit la salle, les commandes et les réservations",
  CASHIER: "voit la salle et les commandes, et encaisse",
};

export function TeamForm() {
  const [state, action, pending] = useActionState<TeamFormState, FormData>(saveTeamMemberAction, {});
  return (
    <form action={action} className="card mt-6 grid gap-3 md:grid-cols-[1.3fr_1.4fr_auto] md:items-end">
      <label>
        <span className="label">Adresse e-mail</span>
        <input className="input" name="email" type="email" required placeholder="prenom@gmail.com" />
      </label>
      <label>
        <span className="label">Accès</span>
        <select className="select" name="role" required defaultValue="">
          <option value="" disabled>
            Choisir
          </option>
          {ASSIGNABLE_ROLES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]} : {ROLE_HINTS[role]}
            </option>
          ))}
        </select>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Enregistrement..." : "Donner l'accès"}
      </button>
      {state.error || state.message ? (
        <p className="text-sm text-brown md:col-span-3" role="status">
          {state.error ?? state.message}
        </p>
      ) : null}
    </form>
  );
}
