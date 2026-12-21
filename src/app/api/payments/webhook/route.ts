import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    {
      ok: false,
      message:
        "Aucun prestataire de paiement n'est activé. Un webhook ne peut pas confirmer une transaction tant que les clés et la vérification de signature ne sont pas configurées.",
    },
    { status: 503 },
  );
}
