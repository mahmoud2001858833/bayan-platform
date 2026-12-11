"use client";
/**
 * «تدقيق القواعد» تحت المحرر: ملاحظات المدقق الحتمي (writingRules) أثناء الكتابة، بلا ذكاء اصطناعي.
 * كل ملاحظة تعرض الخطأ والصواب والقاعدة، وتُصوَّب بنقرة؛ والمؤكد منها يُصوَّب كله بنقرة واحدة.
 */
import React, { useMemo, useState } from "react";
import { BookCheck, CheckCheck, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";
import { applyCertainFixes, applyFinding, checkText, type RuleFinding } from "@/lib/writingRules";

const TONE: Record<string, string> = {
  إملاء: "bg-rose-50 text-rose-700 border-rose-200", همزات: "bg-rose-50 text-rose-700 border-rose-200",
  Spelling: "bg-rose-50 text-rose-700 border-rose-200", نحو: "bg-violet-50 text-violet-700 border-violet-200",
  Grammar: "bg-violet-50 text-violet-700 border-violet-200", ترقيم: "bg-sky-50 text-sky-700 border-sky-200",
  Punctuation: "bg-sky-50 text-sky-700 border-sky-200", عامية: "bg-amber-50 text-amber-800 border-amber-200",
  أسلوب: "bg-amber-50 text-amber-800 border-amber-200", تكرار: "bg-amber-50 text-amber-800 border-amber-200",
  Style: "bg-amber-50 text-amber-800 border-amber-200",
};

export default function RulesCheckPanel(props: {
  text: string;
  onChange: (v: string) => void;
  lang: "arabic" | "english";
}) {
  const { text, onChange, lang } = props;
  const isEn = lang === "english";
  const [open, setOpen] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const findings = useMemo(() => (text.trim().length > 3 ? checkText(text, lang) : []), [text, lang]);
  const certainFixable = findings.filter((f) => f.certain && f.fix !== null);

  if (text.trim().length <= 3) return null;

  const visible = showAll ? findings : findings.slice(0, 8);
  const apply = (f: RuleFinding, replacement?: string) => onChange(applyFinding(text, f, replacement));

  return (
    <section className="mx-4 mb-4 rounded-2xl border border-slate-200 bg-white" dir="rtl" aria-label="تدقيق القواعد">
      <header className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-100">
        <button type="button" onClick={() => setOpen((v) => !v)} className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-900">
          {findings.length === 0 ? <ShieldCheck className="w-4 h-4 text-emerald-600" /> : <BookCheck className="w-4 h-4 text-slate-700" />}
          <span>تدقيق القواعد</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] ${findings.length ? "bg-slate-900 text-white" : "bg-emerald-100 text-emerald-800"}`}>
            {findings.length ? `${findings.length} ${findings.length === 1 ? "ملاحظة" : "ملاحظات"}` : "سليم"}
          </span>
          {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {certainFixable.length > 0 && (
          <button
            type="button"
            onClick={() => onChange(applyCertainFixes(text, certainFixable))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            صوّب المؤكد ({certainFixable.length})
          </button>
        )}
      </header>

      {open && (
        <div className="px-4 py-3">
          {findings.length === 0 ? (
            <p className="text-xs text-slate-600">
              ما وجد المدقق أخطاء في الهمزات أو التاء المربوطة أو الترقيم أو العامية. التصحيح الكامل يقيّم الأفكار والأسلوب أيضاً.
            </p>
          ) : (
            <ul className="space-y-2">
              {visible.map((f, i) => (
                <li key={`${f.start}-${i}`} className="flex flex-wrap items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2">
                  <span className={`shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-extrabold ${TONE[f.category] ?? "bg-slate-100 text-slate-700 border-slate-200"}`}>
                    {f.category}
                  </span>
                  <div className="min-w-0 flex-1 text-xs leading-6">
                    <span className="font-bold text-rose-700 line-through decoration-rose-300" dir={isEn ? "ltr" : "rtl"}>{f.match.trim() || "␣"}</span>
                    {(f.fix !== null || f.alternatives) && <span className="mx-1.5 text-slate-400">←</span>}
                    {f.fix !== null ? (
                      <button type="button" onClick={() => apply(f)} className="font-extrabold text-emerald-700 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-900" dir={isEn ? "ltr" : "rtl"}>
                        {f.fix.trim() || "(احذف المسافة)"}
                      </button>
                    ) : (
                      f.alternatives?.map((alt) => (
                        <button key={alt} type="button" onClick={() => apply(f, alt)} className="ml-1.5 rounded-md bg-white border border-emerald-200 px-1.5 font-extrabold text-emerald-700 hover:bg-emerald-50">
                          {alt}
                        </button>
                      ))
                    )}
                    <p className="text-[11px] text-slate-600">{f.rule}</p>
                  </div>
                  <span className={`shrink-0 text-[10px] font-bold ${f.certain ? "text-rose-600" : "text-slate-500"}`} title={f.certain ? "خطأ مؤكد بالقاعدة ويُحسب في علامة اللغة" : "احتمال قوي؛ تأكد منه حسب المعنى"}>
                    {f.certain ? "مؤكد" : "تحقّق"}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {findings.length > 8 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 text-xs font-bold text-emerald-700 hover:underline">
              {showAll ? "عرض أقل" : `عرض كل الملاحظات (${findings.length})`}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
