"use client";

import { useState } from "react";
import Link from "next/link";
import { WhatsAppIcon } from "./WhatsAppIcon";

function renderFormattedText(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-chocolate">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

export function AssistantWidget({ whatsappHref }: { whatsappHref: string | null }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ text: string; links?: { href: string; label: string }[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await response.json();
      setAnswer(data);
      if (!response.ok) setError(data.text ?? "L'assistant est momentanément indisponible.");
    } catch {
      setError("Impossible de joindre l'assistant. Contactez le restaurant si besoin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="assistant-dock">
      {open ? (
        <div className="assistant-dialog" role="dialog" aria-label="Assistant Nopégali">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-serif text-2xl text-chocolate">Assistant Nopégali</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-sm text-muted hover:text-chocolate"
            >
              Fermer
            </button>
          </div>
          <p className="mb-3 text-sm leading-relaxed text-muted">
            Je réponds avec la carte et les informations enregistrées. Je n&apos;invente ni prix, ni plat, ni horaire.
          </p>
          <form onSubmit={ask} className="grid gap-2.5">
            <label className="sr-only" htmlFor="assistant-question">
              Votre question
            </label>
            <textarea
              id="assistant-question"
              className="textarea"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ex. Quels sont les tarifs de l'arachide ?"
              required
              maxLength={500}
            />
            <button className="btn" disabled={loading} type="submit">
              {loading ? "Recherche..." : "Demander"}
            </button>
          </form>
          {error ? <p className="mt-3 text-sm text-brown">{error}</p> : null}
          {answer ? (
            <div className="mt-4 rounded-xl border border-line bg-ivory/60 p-3 text-sm leading-relaxed text-ink">
              <p className="whitespace-pre-line">{renderFormattedText(answer.text)}</p>
              {answer.links?.length ? (
                <div className="mt-2.5 flex flex-wrap gap-3">
                  {answer.links.map((link) => (
                    <Link key={link.href} href={link.href} className="font-medium text-brown underline">
                      {link.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : (
        <>
          {whatsappHref ? (
            <a
              className="whatsapp-float"
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              aria-label="Écrire au restaurant sur WhatsApp"
            >
              <WhatsAppIcon size={26} />
            </a>
          ) : null}
          <button
            className="assistant-pill"
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>Assistant</span>
          </button>
        </>
      )}
    </div>
  );
}
