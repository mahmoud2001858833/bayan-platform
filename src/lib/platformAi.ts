// Server side: every AI call goes to the main platform's `platform-ai` function with the user's own
// token, so the AI keys never live in this project and each student has a daily limit.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://esifpjjehdnpkhyilctv.supabase.co";

export class PlatformAiError extends Error {
  constructor(message: string, public status: number, public code?: string) {
    super(message);
  }
}

/** The Bearer token the browser sent (authFetch), or "" when the visitor is not signed in. */
export function bearerFrom(req: Request): string {
  return (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
}

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
export type PlatformMessage = { role: "system" | "user" | "assistant"; content: string | Part[] };

export async function callPlatformAI(opts: {
  accessToken: string;
  messages: PlatformMessage[];
  system?: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<{ text: string; provider: string; model: string }> {
  if (!opts.accessToken) throw new PlatformAiError("سجّل الدخول بحساب ذروة العلم لتستخدم بَيَان", 401, "auth_required");
  const res = await fetch(`${SUPABASE_URL}/functions/v1/platform-ai`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${opts.accessToken}` },
    body: JSON.stringify({
      app: "bayan",
      system: opts.system,
      messages: opts.messages,
      maxTokens: opts.maxTokens,
      temperature: opts.temperature,
    }),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new PlatformAiError(data?.error || `AI ${res.status}`, res.status, data?.code);
  return { text: String(data?.text ?? ""), provider: String(data?.provider ?? "platform-ai"), model: "platform-ai" };
}
