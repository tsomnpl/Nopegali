export type RodiumChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

function clean(value: string | undefined) {
  return (value ?? "").trim().replace(/^['"]|['"]$/g, "");
}

export function getRodiumConfig() {
  const apiKey = clean(process.env.RODIUM_API_KEY);
  const baseUrl = clean(process.env.RODIUM_BASE_URL) || "https://api.rodiumai.io/v1";
  const defaultModel = clean(process.env.RODIUM_MODEL) || "rodium/auto";
  return {
    apiKey,
    baseUrl: baseUrl.replace(/\/$/, ""),
    defaultModel,
    configured: Boolean(apiKey),
  };
}

export async function callRodiumChat(messages: RodiumChatMessage[]) {
  const config = getRodiumConfig();
  if (!config.configured) {
    return { ok: false as const, message: "Rodium.AI n'est pas configuré." };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25_000);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.defaultModel,
        messages,
        temperature: 0.2,
        max_tokens: 700,
      }),
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => ({}))) as {
      choices?: { message?: { content?: string } }[];
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        ok: false as const,
        message: payload.error?.message ?? `Rodium.AI a répondu ${response.status}.`,
      };
    }

    const content = payload.choices?.[0]?.message?.content?.trim();
    if (!content) {
      return { ok: false as const, message: "Réponse Rodium.AI vide." };
    }

    return { ok: true as const, content };
  } catch {
    return { ok: false as const, message: "Impossible de joindre Rodium.AI." };
  } finally {
    clearTimeout(timer);
  }
}
