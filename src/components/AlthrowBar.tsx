"use client";
// «جزء من ذروة العلم»: a thin strip on top of the platform with the shared account: who is signed
// in, sign in through afaqalilm.com (one account for all the platforms), and a way back.
import React, { useEffect, useState } from "react";
import { ALTHROW_MAIN_SITE, consumeSsoToken, signInViaAlthrow } from "@/lib/althrowAuth";
import { getSupabase } from "@/lib/supabase";

export function useAlthrowUser() {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const supabase = getSupabase();
    let alive = true;
    (async () => {
      await consumeSsoToken(supabase);
      const { data } = await supabase.auth.getSession();
      if (alive) {
        setEmail(data.session?.user.email ?? null);
        setReady(true);
      }
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => setEmail(session?.user.email ?? null));
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);
  return { email, ready };
}

export default function AlthrowBar() {
  const { email, ready } = useAlthrowUser();
  return (
    <div dir="rtl" className="w-full bg-slate-900 text-slate-100 text-[11px] px-4 py-1.5 flex items-center justify-between gap-2">
      <a href={ALTHROW_MAIN_SITE} className="font-bold hover:underline">
        ← جزء من ذروة العلم
      </a>
      {!ready ? (
        <span className="opacity-60">…</span>
      ) : email ? (
        <span className="flex items-center gap-2">
          <span className="opacity-80 truncate max-w-[45vw]" dir="ltr">{email}</span>
          <button
            type="button"
            onClick={() => getSupabase().auth.signOut()}
            className="rounded-full border border-white/25 px-2 py-0.5 hover:bg-white/10"
          >
            خروج
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => signInViaAlthrow()}
          className="rounded-full bg-amber-400 text-slate-900 font-extrabold px-3 py-0.5 hover:bg-amber-300"
        >
          سجّل الدخول بحساب ذروة العلم
        </button>
      )}
    </div>
  );
}
