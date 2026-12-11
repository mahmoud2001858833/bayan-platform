"use client";
/**
 * زر الإملاء الصوتي: يكتب ما يقوله الطالب في موضع المؤشر، ويحوّل «فاصلة، نقطة، علامة استفهام…» إلى
 * علامات ترقيم (يمكن إيقاف التحويل). يعمل بخدمة التعرّف على الكلام في المتصفح (Chrome / Edge / Safari).
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { HelpCircle, Mic, MicOff, Square } from "lucide-react";
import { DICTATION_HELP, insertDictation, previewDictation, type DictationLang } from "@/lib/spokenPunctuation";

type Rec = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

function getRecognitionCtor(): (new () => Rec) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const ERRORS: Record<string, string> = {
  "not-allowed": "اسمح للموقع باستخدام الميكروفون من إعدادات المتصفح (رمز القفل بجانب الرابط).",
  "service-not-allowed": "المتصفح منع خدمة التعرّف على الكلام. جرّب Chrome أو Edge.",
  "audio-capture": "ما لقينا ميكروفون شغّال على جهازك.",
  network: "الإملاء الصوتي يحتاج اتصال إنترنت.",
  "language-not-supported": "المتصفح لا يدعم هذه اللغة في الإملاء الصوتي.",
};

export default function DictationButton(props: {
  lang: DictationLang;
  value: string;
  onChange: (v: string) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | HTMLInputElement | null>;
  size?: "md" | "sm";
}) {
  const { lang, value, onChange, textareaRef, size = "md" } = props;
  const isEn = lang === "english";
  const [supported, setSupported] = useState(true);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [commandsOn, setCommandsOn] = useState(true);

  const recRef = useRef<Rec | null>(null);
  const wantRef = useRef(false); // الطالب ما زال يريد الاستماع (Chrome يوقف بعد الصمت فنعيد التشغيل)
  const valueRef = useRef(value);
  const caretRef = useRef<number | null>(null);
  const commandsRef = useRef(commandsOn);
  valueRef.current = value;
  commandsRef.current = commandsOn;

  useEffect(() => {
    setSupported(!!getRecognitionCtor());
    try {
      if (localStorage.getItem("bayan_dictation_commands") === "off") setCommandsOn(false);
    } catch {
      /* ignore */
    }
  }, []);

  const caretNow = useCallback(() => {
    const el = textareaRef?.current;
    if (el && document.activeElement === el && el.selectionEnd != null) return el.selectionEnd;
    return caretRef.current ?? valueRef.current.length;
  }, [textareaRef]);

  const commit = useCallback(
    (spoken: string) => {
      const at = Math.min(caretNow(), valueRef.current.length);
      const { value: next, caret } = insertDictation(valueRef.current, at, spoken, lang, commandsRef.current);
      valueRef.current = next;
      caretRef.current = caret;
      onChange(next);
      requestAnimationFrame(() => {
        const el = textareaRef?.current;
        if (!el) return;
        el.focus({ preventScroll: true });
        el.setSelectionRange(caret, caret);
        if ("scrollTop" in el && el instanceof HTMLTextAreaElement) {
          // keep the caret visible while dictating long texts
          const ratio = caret / Math.max(1, next.length);
          if (ratio > 0.9) el.scrollTop = el.scrollHeight;
        }
      });
    },
    [caretNow, lang, onChange, textareaRef]
  );

  const stop = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    setInterim("");
    try {
      recRef.current?.stop();
    } catch {
      /* already stopped */
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      setSupported(false);
      setError("متصفحك لا يدعم الإملاء الصوتي. استخدم Chrome أو Edge أو Safari.");
      return;
    }
    setError(null);
    caretRef.current = caretNow();
    const rec = new Ctor();
    rec.lang = isEn ? "en-US" : "ar-JO";
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onresult = (e) => {
      let pending = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        const txt = r[0].transcript;
        if (r.isFinal) commit(txt);
        else pending += txt;
      }
      setInterim(pending ? previewDictation(pending, lang, commandsRef.current) : "");
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      setError(ERRORS[e.error] ?? "توقف الإملاء الصوتي. اضغط الزر مرة ثانية.");
      if (e.error in ERRORS) wantRef.current = false;
    };
    rec.onend = () => {
      if (wantRef.current) {
        try {
          rec.start();
          return;
        } catch {
          /* fall through */
        }
      }
      setListening(false);
      setInterim("");
    };
    recRef.current = rec;
    wantRef.current = true;
    try {
      rec.start();
      setListening(true);
    } catch {
      setError("ما قدرنا نشغّل الميكروفون. جرّب مرة ثانية.");
      wantRef.current = false;
    }
  }, [caretNow, commit, isEn, lang]);

  useEffect(() => () => {
    wantRef.current = false;
    recRef.current?.abort();
  }, []);

  const toggleCommands = () => {
    setCommandsOn((v) => {
      try {
        localStorage.setItem("bayan_dictation_commands", v ? "off" : "on");
      } catch {
        /* ignore */
      }
      return !v;
    });
  };

  const sm = size === "sm";
  return (
    <span className="relative inline-flex items-center gap-1" dir="rtl">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault() /* keep the caret in the editor */}
        onClick={listening ? stop : start}
        disabled={!supported}
        aria-pressed={listening}
        title={supported ? (isEn ? "Voice typing" : "اكتب بصوتك") : "متصفحك لا يدعم الإملاء الصوتي (استخدم Chrome أو Edge أو Safari)"}
        className={`inline-flex items-center gap-1.5 rounded-lg font-bold transition disabled:opacity-40 ${sm ? "px-2 py-1 text-[11px]" : "px-3 py-1.5 text-xs"} ${
          listening
            ? "bg-rose-600 text-white shadow-[0_0_0_4px_rgba(225,29,72,0.18)]"
            : "bg-white border border-slate-300 text-slate-800 hover:border-emerald-500 hover:text-emerald-800"
        }`}
      >
        {listening ? <Square className="w-3 h-3 fill-white" /> : supported ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
        <span>{listening ? (isEn ? "Stop" : "إيقاف الإملاء") : isEn ? "Dictate" : "إملاء صوتي"}</span>
        {listening && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" aria-hidden />}
      </button>
      <button
        type="button"
        onClick={() => setShowHelp((v) => !v)}
        className="p-1 rounded-md text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
        title="أوامر الترقيم بالصوت"
        aria-expanded={showHelp}
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {showHelp && (
        <div className="absolute top-full mt-2 z-40 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl text-right right-0">
          <p className="text-xs font-extrabold text-slate-900 mb-1">قل الكلمة… فتُكتب العلامة</p>
          <p className="text-[11px] text-slate-500 mb-2 leading-5">
            تكلّم بشكل طبيعي، وقل اسم العلامة مكانها. «نقطة مهمة» و«في هذه النقطة» تبقى كلمات.
          </p>
          <ul className="grid grid-cols-1 gap-1 max-h-60 overflow-y-auto">
            {DICTATION_HELP[lang].map((h) => (
              <li key={h.say} className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2 py-1 text-[11px]">
                <span className="font-bold text-slate-700" dir={isEn ? "ltr" : "rtl"}>{h.say}</span>
                <span className="font-extrabold text-emerald-700 text-sm">{h.writes}</span>
              </li>
            ))}
          </ul>
          <label className="mt-2 flex items-center gap-2 text-[11px] font-bold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={commandsOn} onChange={toggleCommands} className="accent-emerald-600" />
            حوّل كلمات الترقيم إلى علامات
          </label>
        </div>
      )}

      {(listening || error) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex max-w-[92vw] items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-2.5 shadow-2xl backdrop-blur"
        >
          {error ? (
            <>
              <MicOff className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="text-xs font-bold text-rose-700">{error}</span>
              <button type="button" onClick={() => setError(null)} className="text-[11px] font-bold text-slate-500 hover:text-slate-800">إغلاق</button>
            </>
          ) : (
            <>
              <span className="relative flex h-3 w-3 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-60" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-rose-600" />
              </span>
              <span className={`text-sm text-slate-800 truncate max-w-[60vw] ${isEn ? "" : "font-serif"}`} dir={isEn ? "ltr" : "rtl"}>
                {interim || (isEn ? "Listening… say “comma”, “full stop”…" : "أسمعك… قل «فاصلة» أو «نقطة» مكان العلامة")}
              </span>
              <button type="button" onClick={stop} className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-700">
                {isEn ? "Stop" : "إيقاف"}
              </button>
            </>
          )}
        </div>
      )}
    </span>
  );
}
