"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Copy,
  Check,
  Award,
  FileCheck,
  Scale,
  ArrowUpRight,
  Link2,
  MessageSquareText,
  Send,
  Loader2,
  Bot,
  User,
  RotateCcw,
  Volume2,
  Square,
  Columns2,
  Printer,
  TrendingUp,
  Layers,
  Wand2,
} from "lucide-react";
import { EvaluationResult } from "@/lib/ministryAnalyzer";
import { authFetch } from "@/lib/supabase";

interface EvaluationReportViewProps {
  result: EvaluationResult;
  subject?: "arabic" | "english";
  isFromImages?: boolean;
  onApplyModelToEditor?: (modelText: string) => void;
  onApplySingleFix?: (orig: string, fixed: string) => void;
  onReEvaluate?: () => void;
}

interface ExaminerChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function EvaluationReportView({
  result,
  subject = "arabic",
  isFromImages = false,
  onApplyModelToEditor,
  onApplySingleFix,
  onReEvaluate,
}: EvaluationReportViewProps) {
  const [copiedModel, setCopiedModel] = useState(false);
  const [sideBySideMode, setSideBySideMode] = useState(false);
  const [isSpeakingModel, setIsSpeakingModel] = useState(false);
  const [appliedFixes, setAppliedFixes] = useState<Record<number, boolean>>({});
  const [chatMessages, setChatMessages] = useState<ExaminerChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const isEnglish = subject === "english";
  const percentage = Math.round((result.totalEarned / result.totalMax) * 100);
  const badgeColor =
    percentage >= 85
      ? isEnglish
        ? "from-indigo-600 via-blue-700 to-emerald-700"
        : "from-emerald-600 to-teal-700"
      : percentage >= 65
      ? "from-amber-500 to-orange-600"
      : "from-rose-600 to-red-700";

  useEffect(() => {
    setAppliedFixes({});
    const errorsCount = result.diagnosticErrors?.length || 0;
    const coherenceScore = result.coherenceAnalysis?.score ?? 80;
    const weakIndicators = result.criteriaBreakdown
      .flatMap((c) => c.indicators)
      .filter((i) => !i.passed || i.earned < i.max)
      .map((i) => `• **${i.name}**: ${i.feedback}`);

    const initialGreeting = isEnglish
      ? `أهلاً بك! لقد قرأت موضوعك الإنجليزي حول **«${result.topicTitle}»** بالكامل وقيّمته بعلامة **${result.totalEarned} من ${result.totalMax}**${
          result.cefrLevel ? ` (المستوى اللغوي التقديري: **CEFR ${result.cefrLevel}**)` : ""
        }.\n\n**ملخص تشخيصي سريع لمقالتك:**\n- **ترابط الموضوع والأفكار (Coherence):** ${coherenceScore}% — ${
          result.coherenceAnalysis?.topicConnection || "مرتبط بالموضوع"
        }\n- **الملاحظات القواعدية والإملائية المرصودة:** ${errorsCount} ملاحظات.\n${
          weakIndicators.length > 0
            ? `\n**أبرز النقاط التي أنقصت من علامتك:**\n${weakIndicators
                .slice(0, 3)
                .join("\n")}`
            : "\nأداؤك ممتاز ومتوازن في جميع محاور الـ Writing!"
        }\n\nاسألني الآن بالعربي أو بالإنجليزي عن أي جملة في موضوعك، أو اضغط على أحد الأزرار بالأسفل لنناقش كيف ترفع مقالتك لمستوى C1 والعلامة الكاملة!`
      : `أهلاً بك! لقد قرأت موضوع التعبير الذي كتبته حول **«${result.topicTitle}»** كلمةً بكلمة، وحصلت في هذا التقييم على **${result.totalEarned} من ${result.totalMax}**.\n\n**ملخص ما لاحظته في تعبيرك:**\n- **ترابط الموضوع والتعبير:** ${coherenceScore}% — ${
          result.coherenceAnalysis?.topicConnection ||
          "النص يعالج الفكرة المطلوبة"
        }\n- **تسلسل الجمل والفقرات:** ${
          result.coherenceAnalysis?.flowAndTransitions || "تسلسل مقبول"
        }\n- **عدد الأخطاء اللغوية/الإملائية المرصودة:** ${errorsCount} أخطاء.\n${
          weakIndicators.length > 0
            ? `\n**أهم نقاط الضعف التي أثّرت على العلامة:**\n${weakIndicators
                .slice(0, 3)
                .join("\n")}`
            : "\nتعبيرك متماسك وجميل الصياغة!"
        }\n\nأنا جاهز لمناقشتك في كل تفصيل داخل تعبيرك؛ اسألني عن أي نقطة ضعف أو اطلب مني تحسين أي فقرة!`;

    setChatMessages([
      {
        id: `init-${Date.now()}`,
        role: "assistant",
        content: initialGreeting,
      },
    ]);
  }, [result, isEnglish]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakModel = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(result.modelFullMarkVersion);
    utt.lang = isEnglish ? "en-GB" : "ar-SA";
    utt.rate = isEnglish ? 0.92 : 0.95;
    utt.onstart = () => setIsSpeakingModel(true);
    utt.onend = () => setIsSpeakingModel(false);
    utt.onerror = () => setIsSpeakingModel(false);
    window.speechSynthesis.speak(utt);
  };

  const stopSpeakingModel = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeakingModel(false);
    }
  };

  const sendDiscussionMessage = async (textToSend?: string) => {
    const query = (textToSend ?? chatInput).trim();
    if (!query || isChatLoading) return;

    const userMsg: ExaminerChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: query,
    };

    const updatedHistory = [...chatMessages, userMsg];
    setChatMessages(updatedHistory);
    if (!textToSend) setChatInput("");
    setIsChatLoading(true);

    try {
      const res = await authFetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          currentTopic: result.topicTitle,
          scale: result.scale,
          editorText: result.extractedText,
          subject,
          evaluationContext: result,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "تعذّر الاتصال بالمصحح الذكي.");
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
        },
      ]);
      setTimeout(() => {
        chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err: unknown) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            err instanceof Error
              ? `عذراً، حدث خطأ: ${err.message}`
              : "عذراً، تعذر إرسال الرسالة حالياً.",
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const copyModelText = () => {
    navigator.clipboard.writeText(result.modelFullMarkVersion);
    setCopiedModel(true);
    setTimeout(() => setCopiedModel(false), 2000);
  };

  const quickChatQuestions = isEnglish
    ? [
        "ليش خصمتلي علامات في هذا التقييم؟ اشرحلي نقاط ضعفي بالعربي بالتفصيل",
        "أعد صياغة أضعف فقرة في مقالتي بمستوى C1 مع أدوات ربط أكاديمية",
        "اشرح لي أخطاء الـ Grammar والـ Spelling في نصي وكيف أتجنبها بالوزاري",
        "أعطني 5 مفردات ومتلازمات C1 ترفع علامة مقالتي هذه للعلامة الكاملة",
      ]
    : [
        "ليش خصمتلي علامات في هذا التقييم؟ اشرحلي نقاط ضعفي بالتفصيل",
        "كيف أقوّي ترابط الجمل والفقرات مع عنوان الموضوع؟",
        "أعد صياغة أضعف فقرة في تعبيري بأسلوب أقوى وأكثر ترابطاً",
        "اشرح لي الأخطاء الإملائية والنحوية في نصي وكيف أصححها",
      ];

  return (
    <div className="space-y-6 mt-6 animate-fadeIn">
      {/* بطاقة النتيجة النهائية وتوزيع المعايير */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div
          className={`bg-gradient-to-l ${badgeColor} text-white p-6 flex flex-col md:flex-row items-center justify-between gap-6`}
        >
          <div className="space-y-2 text-center md:text-right">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold">
                <Award className="w-4 h-4" />
                <span>
                  {isEnglish
                    ? result.scale === "grade11_15"
                      ? "تقييم الـ Writing المعتمد — High Note (من 15)"
                      : "تقييم الـ Free Writing المعتمد — التوجيهي (من 30)"
                    : result.scale === "grade11_15"
                    ? "تقييم التعبير المعتمد — الصف الحادي عشر (من 15)"
                    : "تقييم التعبير المعتمد — التوجيهي (من 30)"}
                </span>
              </span>

              {isEnglish && result.cefrLevel && (
                <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-black shadow-xs">
                  CEFR Band: {result.cefrLevel}
                </span>
              )}

              {!isEnglish && result.masteryBand && (
                <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-extrabold">
                  {result.masteryBand}
                </span>
              )}

              {result.previousScoreDelta !== undefined &&
                result.previousScoreDelta !== 0 && (
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black ${
                      result.previousScoreDelta > 0
                        ? "bg-emerald-300 text-slate-950"
                        : "bg-rose-200 text-rose-950"
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>
                      {result.previousScoreDelta > 0
                        ? `+${result.previousScoreDelta} علامات تحسّن عن المحاولة السابقة!`
                        : `${result.previousScoreDelta} عن المحاولة السابقة`}
                    </span>
                  </span>
                )}

              {result.evaluatedAt && (
                <span className="px-2.5 py-1 rounded-full bg-black/25 text-[11px] font-mono">
                  وقت الفحص: {result.evaluatedAt}
                </span>
              )}
            </div>

            <h3
              dir={isEnglish ? "ltr" : "rtl"}
              className={`text-2xl font-bold ${
                isEnglish ? "md:text-left" : ""
              }`}
            >
              {result.topicTitle}
            </h3>
            <p className="text-white/90 text-xs">
              {result.evaluatedBy === "gemini-ai"
                ? "صحّحه ذكاء آفاق العلم، وضبط مدقق القواعد علامة اللغة والعقوبات الوزارية."
                : "الذكاء الاصطناعي غير متاح الآن، فصحّحه محرك القواعد المحلي (تقدير تقريبي للأفكار والأسلوب)."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-6 bg-black/20 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20">
              <div className="text-center">
                <div className="text-4xl font-extrabold tracking-tight">
                  {result.totalEarned}{" "}
                  <span className="text-xl font-normal opacity-80">
                    / {result.totalMax}
                  </span>
                </div>
                <div className="text-xs text-white/80 mt-1">
                  العلامة المستحقة ({percentage}%)
                </div>
              </div>
              <div className="h-12 w-px bg-white/20" />
              <div className="grid grid-cols-3 gap-4 text-center text-sm">
                <div>
                  <div className="font-bold text-lg">
                    {result.ideasScore.earned}/{result.ideasScore.max}
                  </div>
                  <div className="text-xs text-white/80">
                    {isEnglish ? "Content" : "الأفكار"}
                  </div>
                </div>
                <div>
                  <div className="font-bold text-lg">
                    {result.stylesScore.earned}/{result.stylesScore.max}
                  </div>
                  <div className="text-xs text-white/80">
                    {isEnglish ? "Cohesion" : "الأسلوب"}
                  </div>
                </div>
                <div>
                  <div className="font-bold text-lg">
                    {result.languageScore.earned}/{result.languageScore.max}
                  </div>
                  <div className="text-xs text-white/80">
                    {isEnglish ? "Grammar" : "اللغة"}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col gap-2">
              {onReEvaluate && (
                <button
                  type="button"
                  onClick={onReEvaluate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-900 hover:bg-amber-50 text-xs font-extrabold shadow-md transition"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-indigo-700" />
                  <span>إعادة التصحيح</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/25 hover:bg-black/40 border border-white/20 text-white text-xs font-bold transition"
                title="طباعة أو حفظ شهادة التقييم كملف PDF"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>طباعة التقرير</span>
              </button>
            </div>
          </div>
        </div>

        {/* بطاقة تحليل ترابط الموضوع والتعبير (Coherence & Topic Relevance) */}
        {result.coherenceAnalysis && (
          <div
            className={`p-6 bg-gradient-to-l ${
              isEnglish
                ? "from-indigo-50/90 via-blue-50/60 to-white border-indigo-200/70"
                : "from-teal-50/90 via-emerald-50/60 to-white border-emerald-200/70"
            } border-b`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-10 h-10 rounded-xl ${
                    isEnglish ? "bg-indigo-600" : "bg-emerald-600"
                  } text-white flex items-center justify-center shadow-xs`}
                >
                  <Link2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-base">
                    {isEnglish
                      ? "تحليل ترابط الموضوع والانسجام الأكاديمي (Coherence & Topic Relevance)"
                      : "تحليل ترابط الموضوع والتعبير والانسجام النصي"}
                  </h4>
                  <p
                    className={`text-xs font-semibold ${
                      isEnglish ? "text-indigo-800" : "text-emerald-800"
                    }`}
                  >
                    {result.coherenceAnalysis.verdict}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl border border-slate-200 shadow-2xs">
                <div className="text-xs font-bold text-slate-600">
                  مؤشر الترابط مع الموضوع:
                </div>
                <span
                  className={`text-lg font-black ${
                    isEnglish ? "text-indigo-700" : "text-emerald-700"
                  }`}
                >
                  {result.coherenceAnalysis.score}%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 space-y-1">
                <div
                  className={`font-extrabold ${
                    isEnglish ? "text-indigo-800" : "text-emerald-800"
                  }`}
                >
                  ١. ارتباط النص بعنوان الموضوع:
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {result.coherenceAnalysis.topicConnection}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-white border border-slate-200/90 space-y-1">
                <div className="font-extrabold text-blue-900">
                  ٢. تسلسل الأفكار وترابط الجمل والفقرات:
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {result.coherenceAnalysis.flowAndTransitions}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1">
                <div className="font-extrabold text-amber-900">
                  ٣. كيف تجعل الترابط أقوى؟
                </div>
                <p className="text-amber-950 leading-relaxed">
                  {result.coherenceAnalysis.suggestionToImproveFlow}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* تشخيص الفقرات فقرةً بفقرة (Paragraph-by-Paragraph Flow Map) */}
        {result.paragraphByParagraph &&
          result.paragraphByParagraph.length > 0 && (
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h4 className="font-bold text-slate-800 text-sm mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>خريطة تشخيص الفقرات (Paragraph-by-Paragraph Diagnosis):</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {result.paragraphByParagraph.map((p) => (
                  <div
                    key={p.index}
                    className={`p-3.5 rounded-xl border bg-white space-y-1.5 ${
                      p.status === "strong"
                        ? "border-emerald-200"
                        : p.status === "good"
                        ? "border-blue-200"
                        : "border-amber-200"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-xs text-slate-900">
                        {p.role}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {p.wordCount} كلمة
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {p.feedback}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* العقوبات المطبقة إن وجدت */}
        {result.penaltiesApplied && result.penaltiesApplied.length > 0 && (
          <div className="p-4 bg-rose-50 border-b border-rose-200">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="font-bold text-rose-900 text-sm">
                  ملاحظات مهمة على الشكل العام:
                </h4>
                <ul className="space-y-1 text-xs text-rose-800">
                  {result.penaltiesApplied.map((pen, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="font-bold bg-rose-200 text-rose-900 px-2 py-0.5 rounded">
                        حسم {pen.deduction} علامة
                      </span>
                      <span className="font-semibold">{pen.rule}:</span>
                      <span>{pen.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* النص المستخرج من خط اليد (في وضع رفع الصور) */}
        {isFromImages && result.extractedText && (
          <div className="p-5 bg-slate-50 border-b border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-600" />
                <span>النص المستخرج من صورتي خط اليد (OCR):</span>
              </h4>
              <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-medium">
                تفريغ حرفي للورقة
              </span>
            </div>
            <pre
              dir={isEnglish ? "ltr" : "rtl"}
              className="whitespace-pre-wrap font-sans text-sm text-slate-700 bg-white p-4 rounded-xl border border-slate-200 leading-relaxed"
            >
              {result.extractedText}
            </pre>
          </div>
        )}

        {/* تفصيل جدول المعايير بشكل مرن غير إجباري */}
        <div className="p-6 border-b border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h4 className="font-bold text-slate-800 text-base">
              بطاقة التقييم التفصيلية (تقييم مرن يركز على جودة التعبير وترابطه):
            </h4>
            <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full font-bold">
              ✓ القوالب الجاهزة والشواهد اختيارية وليست إجبارية
            </span>
          </div>
          <div className="space-y-4">
            {result.criteriaBreakdown.map((cat, idx) => (
              <div
                key={idx}
                className="border border-slate-200 rounded-xl overflow-hidden"
              >
                <div className="bg-slate-100 px-4 py-2.5 flex items-center justify-between">
                  <span className="font-bold text-slate-800 text-sm">
                    {cat.category}
                  </span>
                  <span className="font-extrabold text-sm bg-white px-3 py-1 rounded-lg border border-slate-200 text-emerald-700">
                    {cat.earned} / {cat.max}
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {cat.indicators.map((ind, i) => (
                    <div
                      key={i}
                      className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm bg-white"
                    >
                      <div className="flex items-start gap-2.5">
                        {ind.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <div className="font-semibold text-slate-800">
                            {ind.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5">
                            {ind.feedback}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-md shrink-0 self-end sm:self-center ${
                          ind.passed
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {ind.earned} / {ind.max}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* فحص الشكل العام */}
        <div className="p-6 border-b border-slate-100">
          <h4 className="font-bold text-slate-800 text-base mb-4 flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-600" />
            <span>ملاحظات تنظيم الورقة والفقرات:</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                title: "العنوان في رأس الصفحة",
                item: result.visualInspection.hasTitleAtTop,
              },
              {
                title: "تقسيم الفقرات وتناسقها",
                item: result.visualInspection.hasClearParagraphs,
              },
              {
                title: `حجم الموضوع (${result.visualInspection.lineCountAdequate.estimatedLines} سطراً تقريباً)`,
                item: result.visualInspection.lineCountAdequate,
              },
            ].map((check, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                  check.item.passed
                    ? "bg-emerald-50/60 border-emerald-200"
                    : "bg-amber-50/70 border-amber-200"
                }`}
              >
                {check.item.passed ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold text-xs text-slate-800">
                    {check.title}
                  </div>
                  <div className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {check.item.note}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* جدول تشخيص الأخطاء والتصويب المباشر في المحرر */}
        <div className="p-6 border-b border-slate-100">
          <h4 className="font-bold text-slate-800 text-base mb-3">
            جدول تشخيص الأخطاء اللغوية والأسلوبية والتصويب المقترح:
          </h4>
          {result.diagnosticErrors.length === 0 ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>أحسنت! لم تُرصد أخطاء إملائية أو نحوية حادة في نصك.</span>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">الموضع / الكلمة في النص</th>
                    <th className="p-3">نوع الملاحظة</th>
                    <th className="p-3">السبب والتوضيح</th>
                    <th className="p-3">التصويب الأفضل</th>
                    {onApplySingleFix && <th className="p-3">إصلاح فوري</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {result.diagnosticErrors.map((err, i) => (
                    <tr key={i} className="hover:bg-slate-50/80">
                      <td
                        dir={isEnglish ? "ltr" : "rtl"}
                        className="p-3 font-bold text-rose-700"
                      >
                        {err.originalWord}
                      </td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
                          {err.errorType}
                        </span>
                        {err.source && (
                          <span
                            className={`mt-1 block w-fit px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                              err.source === "rule"
                                ? err.certain
                                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                                  : "bg-slate-100 text-slate-600 border border-slate-200"
                                : "bg-violet-50 text-violet-700 border border-violet-200"
                            }`}
                            title={err.source === "rule" ? "من مدقق القواعد (حتمي)" : "ملاحظة من الذكاء الاصطناعي تحققنا أنها موجودة في نصك"}
                          >
                            {err.source === "rule" ? (err.certain ? "قاعدة • مؤكد" : "قاعدة • تحقّق") : "اقتراح المصحح"}
                          </span>
                        )}
                      </td>
                      <td className="p-3 text-slate-600 text-xs leading-relaxed">
                        {err.reason}
                      </td>
                      <td
                        dir={isEnglish ? "ltr" : "rtl"}
                        className="p-3 font-bold text-emerald-700"
                      >
                        {err.eloquentCorrection}
                      </td>
                      {onApplySingleFix && (
                        <td className="p-3">
                          {err.eloquentCorrection.includes(" / ") ? (
                            <span className="text-[11px] text-slate-500">اختر الصورة المناسبة للمعنى</span>
                          ) : (
                          <button
                            type="button"
                            disabled={Boolean(appliedFixes[i])}
                            onClick={() => {
                              const firstCleanFix =
                                err.eloquentCorrection.split("/")[0]?.trim() ||
                                err.eloquentCorrection;
                              onApplySingleFix(err.originalWord, firstCleanFix);
                              setAppliedFixes((prev) => ({
                                ...prev,
                                [i]: true,
                              }));
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${
                              appliedFixes[i]
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-indigo-600 hover:bg-indigo-700 text-white"
                            }`}
                          >
                            {appliedFixes[i] ? "✓ تم التطبيق" : "طبّق في المحرر"}
                          </button>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ترقيات المفردات المخصصة لنص الطالب (Vocabulary Upgrades) */}
        {result.vocabularyUpgrades && result.vocabularyUpgrades.length > 0 && (
          <div className="p-6 border-b border-slate-100 bg-indigo-50/40">
            <h4 className="font-bold text-indigo-950 text-base mb-3 flex items-center gap-2">
              <Wand2 className="w-4 h-4 text-indigo-600" />
              <span>
                {isEnglish
                  ? "ترقيات المفردات الأكاديمية المقترحة لمقالتك (Lexical C1 Upgrades):"
                  : "بدائل بلاغية وأسلوبية أرقى مقترحة لتعبيرك:"}
              </span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.vocabularyUpgrades.map((vu, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-3.5 border border-indigo-200/70 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold">
                      {vu.basicWord}
                    </span>
                    <span className="text-slate-400">←</span>
                    <div className="flex flex-wrap gap-1.5">
                      {vu.betterAlternatives.map((alt, j) => (
                        <span
                          key={j}
                          className="px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold"
                        >
                          {alt}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600">{vu.reasonOrContext}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* النسخة المحررة الاسترشادية + وضع المقارنة جنباً إلى جنب + النطق الصوتي */}
        <div className="p-6 border-b border-slate-200 bg-gradient-to-b from-emerald-50/40 to-white">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <h4 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-600" />
              <span>
                نموذج استرشادي مترابط بمستوى العلامة الكاملة ({result.totalMax}/
                {result.totalMax}):
              </span>
            </h4>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSideBySideMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                  sideBySideMode
                    ? "bg-indigo-600 text-white border-indigo-700"
                    : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Columns2 className="w-3.5 h-3.5" />
                <span>
                  {sideBySideMode
                    ? "إلغاء المقارنة الجانبية"
                    : "مقارنة جنباً إلى جنب مع نصّي"}
                </span>
              </button>

              {isSpeakingModel ? (
                <button
                  type="button"
                  onClick={stopSpeakingModel}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 text-white"
                >
                  <Square className="w-3 h-3 fill-white" />
                  <span>إيقاف الصوت</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={speakModel}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-indigo-800 hover:bg-indigo-50 transition"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>استمع للنموذج</span>
                </button>
              )}

              {onApplyModelToEditor && (
                <button
                  type="button"
                  onClick={() =>
                    onApplyModelToEditor(result.modelFullMarkVersion)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                >
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>فتح في المحرر</span>
                </button>
              )}

              <button
                type="button"
                onClick={copyModelText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition"
              >
                {copiedModel ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>نسخ النموذج</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {sideBySideMode ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-amber-50/50 border border-amber-200">
                <div className="text-xs font-extrabold text-amber-900 mb-2">
                  📝 نصّك الأصلي ({result.totalEarned}/{result.totalMax}):
                </div>
                <pre
                  dir={isEnglish ? "ltr" : "rtl"}
                  className={`whitespace-pre-wrap ${
                    isEnglish ? "font-sans text-left" : "font-serif"
                  } text-sm text-slate-800 leading-7`}
                >
                  {result.extractedText}
                </pre>
              </div>
              <div className="p-4 rounded-xl bg-white border border-emerald-300 shadow-xs">
                <div className="text-xs font-extrabold text-emerald-800 mb-2">
                  ✨ النموذج الاسترشادي الكامل ({result.totalMax}/
                  {result.totalMax}):
                </div>
                <pre
                  dir={isEnglish ? "ltr" : "rtl"}
                  className={`whitespace-pre-wrap ${
                    isEnglish ? "font-sans text-left" : "font-serif"
                  } text-sm text-slate-800 leading-7`}
                >
                  {result.modelFullMarkVersion}
                </pre>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-white border border-emerald-200/80 shadow-inner">
              <pre
                dir={isEnglish ? "ltr" : "rtl"}
                className={`whitespace-pre-wrap ${
                  isEnglish ? "font-sans text-left" : "font-serif"
                } text-base text-slate-800 leading-8`}
              >
                {result.modelFullMarkVersion}
              </pre>
            </div>
          )}
        </div>

        {/* شات نقاش التقييم مع المصحح الذكي */}
        <div className="p-6 bg-slate-900 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${
                  isEnglish
                    ? "from-indigo-400 to-blue-600 text-white"
                    : "from-emerald-400 to-teal-600 text-slate-950"
                } flex items-center justify-center shadow-md`}
              >
                <MessageSquareText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-base text-white flex items-center gap-2">
                  <span>ناقش المصحح الذكي في تقييمك وأخطائك</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    قرأ موضوعك بالكامل ويعرف نقاط ضعفك ✓
                  </span>
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  اسأله عن سبب خصم أي علامة، أو اطلب منه إعادة صياغة أي جملة أو فقرة في نصك
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 my-4">
            {quickChatQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isChatLoading}
                onClick={() => sendDiscussionMessage(q)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-indigo-600/30 border border-slate-700 hover:border-indigo-400/50 text-xs font-bold text-emerald-200 transition disabled:opacity-50"
              >
                💬 {q}
              </button>
            ))}
          </div>

          <div className="bg-slate-950/80 rounded-2xl border border-slate-800 p-4 max-h-96 overflow-y-auto space-y-3">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${
                  msg.role === "user" ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    msg.role === "user"
                      ? "bg-amber-500 text-slate-950"
                      : isEnglish
                      ? "bg-indigo-600 text-white"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  {msg.role === "user" ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-amber-500/20 border border-amber-400/30 text-amber-100"
                      : "bg-slate-900 border border-slate-800 text-slate-100"
                  }`}
                >
                  <div className="whitespace-pre-wrap">{msg.content}</div>
                  {msg.role === "assistant" && onApplyModelToEditor && (
                    <div className="mt-2 pt-2 border-t border-slate-800 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onApplyModelToEditor(msg.content)}
                        className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>إدراج هذا الرد في المحرر</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isChatLoading && (
              <div className="flex items-center gap-2 text-xs text-emerald-400 px-3 py-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>المصحح الذكي يراجع نصك ويكتب الرد...</span>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendDiscussionMessage();
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="ناقش المصحح في نتيجتك (مثلاً: كيف أحسّن المقدمة؟ أو أعد كتابة الفقرة الثانية)..."
              className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={isChatLoading || !chatInput.trim()}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-extrabold text-xs transition disabled:opacity-50 ${
                isEnglish
                  ? "bg-indigo-500 hover:bg-indigo-400 text-white"
                  : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>إرسال للمصحح</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
