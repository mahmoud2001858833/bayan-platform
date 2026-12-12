"use client";
// The main آفاق العلم Supabase project: same accounts as afaqalilm.com (one login, see althrowAuth.ts).
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { althrowCookieStorage } from "./althrowAuth";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://esifpjjehdnpkhyilctv.supabase.co";
// public anon key (safe in the browser; row-level security protects the data)
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVzaWZwamplaGRucGtoeWlsY3R2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUxNzQ5NDYsImV4cCI6MjA2MDc1MDk0Nn0.xfaLcyAgvZx2yKsNAdf94cuNZQfXPGQcAYb1xiSYI7k";

let client: SupabaseClient | null = null;

/** Browser-only client (the session lives in the shared .afaqalilm.com cookie). */
export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { storage: althrowCookieStorage(), persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}

type Handler = (req: Request) => Promise<Response>;

/**
 * Bayan has no server of its own: these handlers run in the browser (so the site can be plain files
 * under afaqalilm.com/bayan/). They hold no secrets; the AI keys, the sign-in check and the daily
 * limit are all in the main platform's `platform-ai` function.
 */
const HANDLERS: Record<string, () => Promise<{ POST: Handler }>> = {
  "/api/ai-assist": () => import("./api/ai-assist"),
  "/api/chat": () => import("./api/chat"),
  "/api/evaluate-text": () => import("./api/evaluate-text"),
  "/api/evaluate-images": () => import("./api/evaluate-images"),
};

/** Runs one of the handlers above with the signed-in user's token. Same shape as fetch(). */
export async function authFetch(path: keyof typeof HANDLERS & string, init: RequestInit = {}): Promise<Response> {
  const load = HANDLERS[path];
  if (!load) throw new Error(`unknown Bayan API: ${path}`);
  const { data } = await getSupabase().auth.getSession();
  const headers = new Headers(init.headers);
  if (data.session?.access_token) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  const { POST } = await load();
  return POST(new Request(new URL(path, window.location.origin), { method: "POST", headers, body: init.body }));
}
