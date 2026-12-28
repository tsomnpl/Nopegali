"use client";

import { useState } from "react";
import { submitEventQuoteAction } from "@/actions/admin";

export function EventQuoteForm() {
  const [message, setMessage] = useState<string | null>(null);
  async function onSubmit(formData: FormData) {
    const result = await submitEventQuoteAction(formData);
    setMessage(result.error ?? "Demande de devis enregistrée. Le restaurant pourra la traiter.");
  }
  return (
    <form action={onSubmit} className="card-brand grid max-w-xl gap-4">
      <input className="input" name="name" placeholder="Nom" required />
      <input className="input" name="phone" placeholder="Téléphone" required />
      <input className="input" name="email" placeholder="E-mail (facultatif)" type="email" />
      <select className="select" name="eventType" defaultValue="Anniversaire">
        <option>Anniversaire</option>
        <option>Mariage</option>
        <option>Réunion</option>
        <option>Repas d&apos;entreprise</option>
        <option>Cérémonie</option>
        <option>Événement privé</option>
        <option>Traiteur</option>
      </select>
      <input className="input" name="date" type="date" required />
      <input className="input" name="guests" type="number" min={1} placeholder="Nombre de participants" required />
      <input className="input" name="budgetNote" placeholder="Budget estimatif (facultatif)" />
      <textarea className="textarea" name="menuWish" placeholder="Menu souhaité" />
      <textarea className="textarea" name="needs" placeholder="Besoins particuliers" />
      {message ? <p>{message}</p> : null}
      <button className="btn" type="submit">
        Demander un devis
      </button>
    </form>
  );
}
