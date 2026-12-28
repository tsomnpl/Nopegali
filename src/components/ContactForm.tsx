"use client";

import { useState } from "react";
import { submitContactAction } from "@/actions/admin";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppButton } from "./WhatsAppIcon";

export function ContactForm({
  whatsapp,
  name = "",
  email = "",
}: {
  whatsapp: string | null;
  name?: string;
  email?: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [ticket, setTicket] = useState<{ code: string; message: string } | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const result = await submitContactAction(formData);
    setError(result.error ?? null);
    if (result.code) setTicket({ code: result.code, message: String(formData.get("message")) });
  }

  if (ticket) {
    return (
      <div className="card-brand grid gap-4" role="status">
        <p className="kicker">Ticket {ticket.code}</p>
        <p className="font-serif text-3xl text-chocolate">Votre demande est enregistrée</p>
        <p className="text-muted">L&apos;équipe vous répondra avec les coordonnées indiquées. Gardez ce numéro.</p>
        <div className="flex flex-wrap gap-3">
          <WhatsAppButton
            href={whatsappLink(whatsapp, `Bonjour Nopégali, je vous écris pour le ticket ${ticket.code} : ${ticket.message}`)}
          >
            Continuer sur WhatsApp
          </WhatsAppButton>
          <button type="button" className="btn btn-outline-dark" onClick={() => setTicket(null)}>
            Nouvelle demande
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card-brand grid gap-4">
      <label>
        <span className="label">Nom</span>
        <input className="input" name="name" defaultValue={name} required />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="label">Téléphone / WhatsApp</span>
          <input className="input" name="phone" type="tel" required />
        </label>
        <label>
          <span className="label">E-mail (facultatif)</span>
          <input className="input" name="email" type="email" defaultValue={email} />
        </label>
      </div>
      <label>
        <span className="label">Votre message</span>
        <textarea className="textarea" name="message" required />
      </label>
      {error ? (
        <p className="text-sm text-brown" role="alert">
          {error}
        </p>
      ) : null}
      <button className="btn" type="submit">
        Envoyer ma demande
      </button>
    </form>
  );
}
