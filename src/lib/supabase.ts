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

/** fetch() for this site's /api routes: adds the signed-in user's token, which the route forwards
 * to the platform-ai function (the AI keys stay on the main platform's server). */
export async function authFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const { data } = await getSupabase().auth.getSession();
  const headers = new Headers(init.headers);
  if (data.session?.access_token) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  return fetch(input, { ...init, headers });
}
