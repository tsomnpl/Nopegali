"use client";

import { useState } from "react";
import { loginAction, registerAction } from "@/actions/auth";

export function LoginForm({ next, staff = false }: { next?: string; staff?: boolean }) {
  const [error, setError] = useState<string | null>(null);
  async function onSubmit(formData: FormData) {
    const result = await loginAction(formData);
    if (result?.error) setError(result.error);
  }
  return (
    <form action={onSubmit} className="card-brand grid max-w-md gap-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <label>
        <span className="label">E-mail</span>
        <input className="input" name="email" type="email" required />
      </label>
      <label>
        <span className="label">Mot de passe</span>
        <input className="input" name="password" type="password" required />
      </label>
      {staff ? (
        <p className="text-sm text-muted">
          Démo : admin@nopegali.demo · cuisine@nopegali.demo · salle@nopegali.demo — mot de passe Demo-Nopegali-2026!
        </p>
      ) : null}
      {error ? <p>{error}</p> : null}
      <button className="btn" type="submit">
        Connexion
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [error, setError] = useState<string | null>(null);
  async function onSubmit(formData: FormData) {
    const result = await registerAction(formData);
    if (result?.error) setError(result.error);
  }
  return (
    <form action={onSubmit} className="card-brand grid max-w-md gap-4">
      <input className="input" name="name" placeholder="Nom" required />
      <input className="input" name="email" type="email" placeholder="E-mail" required />
      <input className="input" name="phone" placeholder="Téléphone" />
      <input className="input" name="password" type="password" placeholder="Mot de passe (8 caractères min.)" required />
      {error ? <p>{error}</p> : null}
      <button className="btn" type="submit">
        Créer un compte
      </button>
    </form>
  );
}
