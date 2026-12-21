import { NextResponse } from "next/server";
import { answerAssistant } from "@/lib/ai";

export async function POST(request: Request) {
  const body = (await request.json()) as { question?: string };
  const question = body.question?.trim();
  if (!question) {
    return NextResponse.json({ text: "Posez une question sur le menu, la réservation ou la commande." });
  }
  const answer = await answerAssistant(question);
  return NextResponse.json(answer);
}
