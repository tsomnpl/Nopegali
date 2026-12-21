import { NextResponse } from "next/server";
import { answerAssistant } from "@/lib/ai";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 12;
const hits = new Map<string, number[]>();

function clientKey(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

function limited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((stamp) => now - stamp < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function POST(request: Request) {
  if (limited(clientKey(request))) {
    return NextResponse.json(
      { text: "Trop de questions pour le moment. Réessayez dans quelques minutes, ou contactez le restaurant." },
      { status: 429 },
    );
  }

  const body = (await request.json().catch(() => ({}))) as { question?: string };
  const question = body.question?.trim() ?? "";
  if (!question) {
    return NextResponse.json({ text: "Posez une question sur le menu, la réservation ou la commande." });
  }
  if (question.length > 500) {
    return NextResponse.json({ text: "La question est trop longue. Reformulez-la en une phrase courte." });
  }

  const answer = await answerAssistant(question);
  return NextResponse.json(answer);
}
