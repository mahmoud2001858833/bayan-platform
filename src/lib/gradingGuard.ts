/**
 * حارس التصحيح: الذكاء الاصطناعي يقترح والقواعد تحسم.
 *
 * - العلامات تُقصّ إلى حدودها وتُجمع هنا (لا نأخذ «المجموع» من النموذج).
 * - علامة اللغة لها سقف يُحسب من الأخطاء المؤكدة التي وجدها مدقق القواعد (writingRules).
 * - العقوبات الوزارية (العنوان، تغيير الشكل الفني، الخروج عن الموضوع) تُطبق بقيمها الثابتة من الجدول،
 *   والنموذج يقدّم الدليل فقط.
 * - أي خطأ يقتبسه النموذج ولا يوجد حرفياً في نص الطالب يُحذف.
 */
import { MINISTRY_PENALTIES } from "@/data/ministryKnowledgeBase";
import type { CriterionScoreBreakdown, DiagnosticErrorItem, EvaluationResult } from "./ministryAnalyzer";
import { bare, checkText, type RuleFinding } from "./writingRules";

type Lang = "arabic" | "english";
type Scale = "grade11_15" | "tawjihi_30";

export function sectionMaxes(scale: Scale, lang: Lang) {
  const g11 = scale === "grade11_15";
  return {
    total: g11 ? 15 : 30,
    ideas: g11 ? 6 : 10,
    styles: g11 ? (lang === "english" ? 5 : 6) : 10,
    language: g11 ? (lang === "english" ? 4 : 3) : 10,
  };
}

const ERROR_TYPE: Record<string, DiagnosticErrorItem["errorType"]> = {
  إملاء: "إملائي", همزات: "إملائي", Spelling: "إملائي", نحو: "نحوي وتركيبي", Grammar: "نحوي وتركيبي",
  ترقيم: "ترقيم وشكل", Punctuation: "ترقيم وشكل", عامية: "أسلوبي وبلاغي", أسلوب: "أسلوبي وبلاغي",
  تكرار: "أسلوبي وبلاغي", Style: "أسلوبي وبلاغي",
};

export function findingsToDiagnostics(findings: RuleFinding[]): DiagnosticErrorItem[] {
  return findings.map((f) => ({
    originalWord: f.match.trim(),
    errorType: ERROR_TYPE[f.category] ?? "إملائي",
    reason: f.rule,
    eloquentCorrection: f.fix?.trim() || f.alternatives?.join(" / ") || "راجع القاعدة",
    source: "rule" as const,
    certain: f.certain,
  }));
}

/** وزن الخطأ المؤكد من علامة اللغة: الإملاء والنحو والعامية خطأ كامل، والترقيم والتكرار نصف خطأ */
function errorWeight(f: RuleFinding) {
  return ["ترقيم", "Punctuation", "تكرار", "Style"].includes(f.category) ? 0.5 : 1;
}

/**
 * سقف علامة اللغة: كل خطأ مؤكد (مختلف) ينقص ٥٪ من علامة اللغة، والترقيم نصف ذلك.
 * الخطأ نفسه إذا تكرر يُحسب مرة واحدة، والسقف لا ينزل عن ربع العلامة ما دام النص مقروءاً.
 */
export function languageCeiling(maxLang: number, findings: RuleFinding[]) {
  const seen = new Set<string>();
  let units = 0;
  for (const f of findings) {
    if (!f.certain) continue;
    const key = `${f.ruleId}:${bare(f.match).trim()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    units += errorWeight(f);
  }
  const ceiling = Math.max(maxLang * 0.25, maxLang - units * maxLang * 0.05);
  return { ceiling: roundHalf(ceiling, "down"), units, distinct: seen.size };
}

function roundHalf(n: number, mode: "near" | "down" = "near") {
  return mode === "down" ? Math.floor(n * 2) / 2 : Math.round(n * 2) / 2;
}
const clamp = (n: unknown, max: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.min(Math.max(v, 0), max) : NaN;
};

/** العنوان: أول سطر غير فارغ قصير (١٢ كلمة فأقل) ويليه نص */
export function hasTitleLine(text: string) {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  return lines.length >= 2 && lines[0].split(/\s+/).length <= 12;
}

const normQuote = (s: string) =>
  bare(s).replace(/[«»"'“”().،,؛;:!؟?\-–]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();

/** يبقي أخطاء النموذج الموجودة حرفياً في النص، والتي لم يغطها مدقق القواعد */
export function groundAiErrors(text: string, aiErrors: unknown, ruleDiag: DiagnosticErrorItem[]): DiagnosticErrorItem[] {
  if (!Array.isArray(aiErrors)) return [];
  const hay = normQuote(text);
  const covered = new Set(ruleDiag.map((d) => normQuote(d.originalWord)));
  const out: DiagnosticErrorItem[] = [];
  for (const e of aiErrors as DiagnosticErrorItem[]) {
    const q = normQuote(String(e?.originalWord ?? ""));
    const fix = normQuote(String(e?.eloquentCorrection ?? ""));
    if (q.length < 2 || !hay.includes(q) || q === fix || covered.has(q)) continue;
    if ([...covered].some((c) => c && (q.includes(c) || c.includes(q)))) continue;
    covered.add(q);
    out.push({ ...e, source: "ai", certain: false });
    if (out.length >= 12) break;
  }
  return out;
}

/** يوزّع علامة القسم على مؤشراته بالنسبة، فلا يختلف مجموع المؤشرات عن علامة القسم */
function normalizeCategory(cat: CriterionScoreBreakdown | undefined, earned: number, max: number, fallbackName: string): CriterionScoreBreakdown {
  const indicators = Array.isArray(cat?.indicators) && cat!.indicators.length ? cat!.indicators : [{ name: fallbackName, earned, max, passed: earned >= max * 0.6, feedback: "" }];
  const rawMax = indicators.reduce((s, i) => s + (Number(i.max) > 0 ? Number(i.max) : 1), 0);
  const rawEarned = indicators.reduce((s, i) => s + Math.max(0, Math.min(Number(i.earned) || 0, Number(i.max) > 0 ? Number(i.max) : 1)), 0);
  let maxLeft = max, earnedLeft = earned;
  const out = indicators.map((ind, idx) => {
    const last = idx === indicators.length - 1;
    const share = (Number(ind.max) > 0 ? Number(ind.max) : 1) / rawMax;
    const iMax = last ? maxLeft : roundHalf(max * share);
    const iEarnedRaw = Math.max(0, Math.min(Number(ind.earned) || 0, Number(ind.max) > 0 ? Number(ind.max) : 1));
    const iEarned = last ? Math.max(0, Math.min(earnedLeft, iMax)) : Math.min(iMax, roundHalf(rawEarned > 0 ? (earned * iEarnedRaw) / rawEarned : 0));
    maxLeft -= iMax;
    earnedLeft -= iEarned;
    return { ...ind, max: iMax, earned: iEarned, passed: iMax > 0 && iEarned >= iMax * 0.6, feedback: String(ind.feedback ?? "") };
  });
  return { category: cat?.category ?? fallbackName, earned, max, indicators: out };
}

export interface AiChecks {
  topicCheck?: { offTopic?: boolean; evidence?: string };
  genreCheck?: { matches?: boolean; writtenAs?: string; evidence?: string };
}

/**
 * يحسم النتيجة النهائية من اقتراح النموذج (parsed) ونتيجة المحرك المحلي (local) وقواعد التدقيق.
 * يُستدعى أيضاً عند فشل النموذج، فتصبح النتيجة المحلية نفسها مضبوطة بالقواعد.
 */
export function finalizeEvaluation(opts: {
  text: string;
  topicTitle: string;
  scale: Scale;
  lang: Lang;
  parsed: Partial<EvaluationResult> & AiChecks;
  local: EvaluationResult;
  fromAi: boolean;
  /** النص مستخرج من صورة خط اليد: أخطاء القراءة الآلية لا تُحسب على الطالب (لا سقف للغة)، والعنوان من الفحص البصري */
  ocr?: boolean;
}): EvaluationResult & { rules: { ceiling: number; distinctErrors: number; certainCount: number; checkedCount: number } } {
  const { text, scale, lang, parsed, local, fromAi } = opts;
  const max = sectionMaxes(scale, lang);
  const findings = checkText(text, lang).map((f) => (opts.ocr ? { ...f, certain: false } : f));
  const ruleDiag = findingsToDiagnostics(findings);
  const { ceiling, distinct } = opts.ocr ? { ceiling: max.language, distinct: 0 } : languageCeiling(max.language, findings);

  const pick = (ai: unknown, loc: number, m: number) => {
    const v = clamp(ai, m);
    return roundHalf(Number.isNaN(v) ? Math.min(loc, m) : v);
  };
  const ideas = pick(parsed.ideasScore?.earned, local.ideasScore.earned, max.ideas);
  const styles = pick(parsed.stylesScore?.earned, local.stylesScore.earned, max.styles);
  const proposedLang = pick(parsed.languageScore?.earned, local.languageScore.earned, max.language);
  const language = Math.min(proposedLang, ceiling);

  const penalties: EvaluationResult["penaltiesApplied"] = [];
  const g11 = scale === "grade11_15";
  const table = Object.fromEntries(MINISTRY_PENALTIES.map((p) => [p.id, p]));

  if (language < proposedLang) {
    penalties.push({
      rule: lang === "english" ? "سقف علامة اللغة (أخطاء مؤكدة)" : "سقف علامة اللغة (أخطاء مؤكدة)",
      deduction: proposedLang - language,
      reason: `وجد المدقق ${distinct} ${distinct === 1 ? "خطأً مؤكداً" : "أخطاء مؤكدة"} بالقواعد؛ كل خطأ مختلف ينقص ٥٪ من علامة اللغة (والترقيم نصف ذلك). صحّحها من قائمة «تدقيق القواعد» لترتفع العلامة.`,
    });
  }

  let deductions = 0;
  let zero = false;
  const titleOk = opts.ocr ? parsed.visualInspection?.hasTitleAtTop?.passed !== false : hasTitleLine(text);
  if (!titleOk) {
    const d = g11 ? 1 : 2;
    deductions += d;
    penalties.push({ rule: table.missing_title?.rule ?? "نسيان العنوان", deduction: d, reason: "لم نجد عنواناً في السطر الأول. اكتب عنوان الموضوع في أول سطر وحده." });
  }
  if (fromAi && parsed.genreCheck?.matches === false && String(parsed.genreCheck?.evidence ?? "").trim().length > 10) {
    const d = g11 ? 2 : 10;
    deductions += d;
    penalties.push({ rule: table.wrong_genre?.rule ?? "تغيير الشكل الفني", deduction: d, reason: `كُتب النص بشكل «${parsed.genreCheck.writtenAs ?? "مختلف"}» بدل الشكل المطلوب. ${parsed.genreCheck.evidence}` });
  }
  const coherence = Number(parsed.coherenceAnalysis?.score ?? local.coherenceAnalysis?.score ?? 100);
  if (fromAi && parsed.topicCheck?.offTopic === true && coherence <= 25 && String(parsed.topicCheck?.evidence ?? "").trim().length > 10) {
    zero = true;
    penalties.push({ rule: table.off_topic?.rule ?? "الخروج عن الموضوع", deduction: max.total, reason: parsed.topicCheck.evidence! });
  }

  const sum = ideas + styles + language;
  const totalEarned = zero ? 0 : Math.max(0, roundHalf(sum - deductions));

  const aiCats = Array.isArray(parsed.criteriaBreakdown) && parsed.criteriaBreakdown.length >= 3 ? parsed.criteriaBreakdown : local.criteriaBreakdown;
  const criteriaBreakdown = [
    normalizeCategory(aiCats[0], ideas, max.ideas, "الأفكار وترابط الموضوع"),
    normalizeCategory(aiCats[1], styles, max.styles, "الأسلوب والبناء"),
    normalizeCategory(aiCats[2], language, max.language, "سلامة اللغة"),
  ];

  const aiDiag = fromAi ? groundAiErrors(text, parsed.diagnosticErrors, ruleDiag) : [];
  const ruleFirst = [...ruleDiag.filter((d) => d.certain), ...ruleDiag.filter((d) => !d.certain)].slice(0, 30);

  const base = fromAi ? { ...local, ...parsed } : local;
  return {
    ...base,
    scale,
    genre: local.genre,
    topicTitle: opts.topicTitle,
    extractedText: text,
    totalEarned,
    totalMax: max.total,
    ideasScore: { earned: ideas, max: max.ideas },
    stylesScore: { earned: styles, max: max.styles },
    languageScore: { earned: language, max: max.language },
    criteriaBreakdown,
    penaltiesApplied: penalties,
    diagnosticErrors: [...ruleFirst, ...aiDiag],
    strengths: (Array.isArray(parsed.strengths) && parsed.strengths.length ? parsed.strengths : local.strengths).slice(0, 6),
    improvementTips: (Array.isArray(parsed.improvementTips) && parsed.improvementTips.length ? parsed.improvementTips : local.improvementTips).slice(0, 6),
    visualInspection: opts.ocr && parsed.visualInspection ? parsed.visualInspection : local.visualInspection,
    evaluatedBy: fromAi ? "gemini-ai" : "bayan-ministry-engine",
    evaluatedAt: new Date().toLocaleTimeString("ar-JO", { timeZone: "Asia/Amman" }),
    rules: { ceiling, distinctErrors: distinct, certainCount: findings.filter((f) => f.certain).length, checkedCount: findings.length },
  };
}

/** ملخص قصير لأخطاء القواعد يُرسل للنموذج كي لا يكررها ولا يعارضها */
export function findingsForPrompt(text: string, lang: Lang): string {
  const f = checkText(text, lang).filter((x) => x.certain).slice(0, 25);
  if (!f.length) return lang === "english" ? "(no certain rule errors found)" : "(لم يجد المدقق أخطاء مؤكدة)";
  return f.map((x) => `- «${x.match.trim()}» ← «${x.fix ?? x.alternatives?.join(" / ")}» (${x.category})`).join("\n");
}
