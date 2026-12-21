"use client";

import { useState } from "react";
import Link from "next/link";

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<{ text: string; links?: { href: string; label: string }[] } | null>(null);
  const [loading, setLoading] = useState(false);

  async function ask(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    const response = await fetch("/api/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const data = await response.json();
    setAnswer(data);
    setLoading(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {open ? (
        <div className="card-brand w-[min(92vw,360px)] bg-ivory">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-serif text-xl">Assistant Nopégali</p>
            <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted">
              Fermer
            </button>
          </div>
          <p className="mb-3 text-sm text-muted">
            Je réponds uniquement avec les données enregistrées. Je n&apos;invente ni prix ni allergènes.
          </p>
          <form onSubmit={ask} className="grid gap-2">
            <textarea
              className="textarea"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ex. Je cherche un plat traditionnel togolais."
              required
            />
            <button className="btn" disabled={loading} type="submit">
              {loading ? "Recherche..." : "Demander"}
            </button>
          </form>
          {answer ? (
            <div className="mt-3 text-sm">
              <p>{answer.text}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {answer.links?.map((link) => (
                  <Link key={link.href} href={link.href} className="underline">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <button className="btn btn-gold" type="button" onClick={() => setOpen(true)}>
          Assistant
        </button>
      )}
    </div>
  );
}
