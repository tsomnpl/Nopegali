"use client";

import { useState } from "react";
import { createReservationAction } from "@/actions/reservations";

export function ReservationForm() {
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(formData: FormData) {
    const result = await createReservationAction(formData);
    setMessage(result.error ?? `Demande enregistrée. Code : ${result.code}. En attente de confirmation.`);
  }

  return (
    <form action={onSubmit} className="card-brand grid w-full gap-4">
      <label>
        <span className="label">Nom</span>
        <input className="input" name="name" required />
      </label>
      <label>
        <span className="label">Téléphone</span>
        <input className="input" name="phone" required />
      </label>
      <label>
        <span className="label">E-mail (facultatif)</span>
        <input className="input" name="email" type="email" />
      </label>
      <label>
        <span className="label">Date</span>
        <input className="input" name="date" type="date" required />
      </label>
      <label>
        <span className="label">Heure</span>
        <input className="input" name="time" type="time" required />
      </label>
      <label>
        <span className="label">Personnes</span>
        <input className="input" name="partySize" type="number" min={1} defaultValue={2} required />
      </label>
      <label>
        <span className="label">Espace</span>
        <select className="select" name="zone" defaultValue="CLASSIC">
          <option value="CLASSIC">Salle classique</option>
          <option value="VIP">Salle VIP</option>
        </select>
      </label>
      <label>
        <span className="label">Demandes spéciales</span>
        <textarea className="textarea" name="specialRequests" />
      </label>
      {message ? <p>{message}</p> : null}
      <button className="btn" type="submit">
        Envoyer la demande
      </button>
    </form>
  );
}
