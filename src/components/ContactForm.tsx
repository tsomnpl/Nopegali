"use client";

import { useState } from "react";
import { submitContactAction } from "@/actions/admin";

export function ContactForm() {
  const [message, setMessage] = useState<string | null>(null);
  async function onSubmit(formData: FormData) {
    const result = await submitContactAction(formData);
    setMessage(result.error ?? "Message enregistré. L'équipe pourra le consulter dans l'administration.");
  }
  return (
    <form action={onSubmit} className="card-brand grid gap-4">
      <input className="input" name="name" placeholder="Nom" required />
      <input className="input" name="phone" placeholder="Téléphone" />
      <input className="input" name="email" placeholder="E-mail" type="email" />
      <textarea className="textarea" name="message" placeholder="Votre message" required />
      {message ? <p>{message}</p> : null}
      <button className="btn" type="submit">
        Envoyer
      </button>
    </form>
  );
}
