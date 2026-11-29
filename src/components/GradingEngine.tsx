"use client";

import React, { useEffect, useState } from "react";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  FileText,
  Camera,
  Sparkles,
  AlertCircle,
  Wand2,
  Loader2,
  AlignRight,
  Quote,
  Feather,
  Bot,
  Volume2,
  Square,
  ShieldCheck,
  Languages,
  Zap,
  Plus,
  Trash2,
} from "lucide-react";
import {
  ArtGenre,
  FIRAS_MAJDI_STRATEGY,
  GradingScale,
  MINISTRY_35_TOPICS,
  MODEL_TEMPLATES,
} from "@/data/ministryKnowledgeBase";
import { analyzeLiveText, EvaluationResult } from "@/lib/ministryAnalyzer";
import ImageGraderModal from "./ImageGraderModal";
import EvaluationReportView from "./EvaluationReportView";

interface GradingEngineProps {
  scale: GradingScale;
  setScale: (s: GradingScale) => void;
  genre: ArtGenre;
  setGenre: (g: ArtGenre) => void;
  topicTitle: string;
  setTopicTitle: (t: string) => void;
  editorText: string;
  setEditorText: React.Dispatch<React.SetStateAction<string>>;
  timerSeconds: number;
  setTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
  timerRunning: boolean;
  setTimerRunning: React.Dispatch<React.SetStateAction<boolean>>;
  apiKey: string;
  onScoreRecorded?: (result: EvaluationResult) => void;
}

export default function GradingEngine({
  scale,
  setScale,
  genre,
  setGenre,
  topicTitle,
  setTopicTitle,
  editorText,
  setEditorText,
  timerSeconds,
  setTimerSeconds,
  timerRunning,
  setTimerRunning,
  apiKey,
  onScoreRecorded,
}: GradingEngineProps) {
  const [inputMode, setInputMode] = useState<"text" | "images">("text");
  const [linedPaperMode, setLinedPaperMode] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [showIdeaPolisher, setShowIdeaPolisher] = useState(false);
  const [rawArabicIdea, setRawArabicIdea] = useState("");
  const [polishedIdeaOutput, setPolishedIdeaOutput] = useState<string | null>(
    null
  );
  const [isPolishingIdea, setIsPolishingIdea] = useState(false);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [aiLoadingAction, setAiLoadingAction] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [lastEarnedScore, setLastEarnedScore] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, setTimerSeconds, setTimerRunning]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  const speakArabicText = (txt: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (!txt.trim()) return;
    const utt = new SpeechSynthesisUtterance(txt);
    utt.lang = "ar-SA";
    utt.rate = 0.95;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utt);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const matchedTopic = MINISTRY_35_TOPICS.find(
    (t) => t.title.trim() === topicTitle.trim()
  );

  const liveStats = analyzeLiveText(editorText, topicTitle, genre);

  const insertSnippet = (snippet: string) => {
    setEditorText((prev) => {
      if (!prev.trim()) return `${topicTitle}\n\n    ${snippet}`;
      return `${prev}${
        prev.endsWith(" ") || prev.endsWith("\n") ? "" : " "
      }${snippet}`;
    });
  };

  const insertNewIndentedParagraph = () => {
    setEditorText((prev) => {
      if (!prev.trim()) return `${topicTitle}\n\n    `;
      return `${prev.trimEnd()}\n\n    `;
    });
  };

  const applySingleQuickFix = (orig: string, replacement: string) => {
    setEditorText((prev) => prev.replace(orig, replacement));
  };

  const applyAllQuickFixes = () => {
    if (!liveStats.liveQuickFixes) return;
    setEditorText((prev) => {
      let updated = prev;
      for (const qf of liveStats.liveQuickFixes || []) {
        updated = updated.replace(qf.matchText, qf.replacement);
      }
      return updated;
    });
  };

  const handlePolishIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawArabicIdea.trim() || isPolishingIdea) return;
    setIsPolishingIdea(true);
    setPolishedIdeaOutput(null);
    try {
      const res = await fetch("/api/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "translate_and_upgrade_idea",
          topicTitle,
          ideaInput: rawArabicIdea,
          subject: "arabic",
          apiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر ترفيع الفكرة.");
      setPolishedIdeaOutput(data.result);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ أثناء ترفيع الفكرة."
      );
    } finally {
      setIsPolishingIdea(false);
    }
  };

  const handleAiAssist = async (
    action:
      | "generate_intro"
      | "generate_body1_witness"
      | "generate_body2_firas"
      | "generate_conclusion"
      | "smart_continue_writing"
      | "fix_grammar_keep_voice"
      | "elevate_current_text"
      | "generate_full_model",
    replaceAll = false
  ) => {
    setAiLoadingAction(action);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          topicTitle,
          genre,
          scale,
          currentText: editorText,
          subject: "arabic",
          apiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "تعذّر التوليد بالذكاء الاصطناعي.");
      }

      if (replaceAll) {
        setEditorText(data.result);
      } else if (action === "smart_continue_writing") {
        setEditorText((prev) => {
          if (!prev.trim()) return `${topicTitle}\n\n    ${data.result.trim()}`;
          return `${prev.trimEnd()} ${data.result.trim()}`;
        });
      } else {
        setEditorText((prev) => {
          if (!prev.trim()) {
            return `${topicTitle}\n\n    ${data.result.trim()}`;
          }
          return `${prev.trimEnd()}\n\n    ${data.result.trim()}`;
        });
      }
    } catch (err: unknown) {
      if (action === "generate_full_model") {
        const template = MODEL_TEMPLATES[genre] || MODEL_TEMPLATES.essay;
        setEditorText(template.content);
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "حدث خطأ أثناء الاتصال بالذكاء الاصطناعي."
        );
      }
    } finally {
      setAiLoadingAction(null);
    }
  };

  const handleEvaluateText = async () => {
    if (!editorText.trim() || editorText.trim().length < 10) {
      setErrorMsg(
        "يرجى كتابة موضوع التعبير في المحرر أولاً أو الضغط على «توليد نموذج كامل بالذكاء الاصطناعي» لتجربة المصحح."
      );
      return;
    }

    const previousEarned = evalResult ? evalResult.totalEarned : lastEarnedScore;
    setIsEvaluating(true);
    setEvalResult(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/evaluate-text?t=${Date.now()}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          text: editorText,
          topicTitle,
          scale,
          genre,
          subject: "arabic",
          runId: Date.now(),
          apiKey,
        }),
      });
      const data: EvaluationResult = await res.json();
      if (!res.ok) {
        throw new Error(
          (data as unknown as { error?: string }).error || "تعذّر إجراء التصحيح."
        );
      }
      if (previousEarned !== null && previousEarned !== undefined) {
        data.previousScoreDelta = data.totalEarned - previousEarned;
      }
      setLastEarnedScore(data.totalEarned);
      setEvalResult(data);
      if (onScoreRecorded) {
        onScoreRecorded(data);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ غير متوقع أثناء التصحيح."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* لوحة اختيار نظام التصحيح الوزاري والفن التعبيري والموضوع */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600">
              ١. اختر نظام التصحيح الوزاري المعتمد:
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setScale("grade11_15");
                  if (genre === "letter") setGenre("essay");
                }}
                className={`p-3 rounded-xl border text-right transition ${
                  scale === "grade11_15"
                    ? "bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">
                    معيار الحادي عشر الرسمي
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white">
                    15 علامة
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  الأفكار والترابط (6) • الأساليب (6) • اللغة (3)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setScale("tawjihi_30")}
                className={`p-3 rounded-xl border text-right transition ${
                  scale === "tawjihi_30"
                    ? "bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/20"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">
                    معيار التوجيهي الوزاري
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-teal-700 text-white">
                    30 علامة
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  الأفكار ف (10) • الأسلوب س (10) • اللغة ل (10)
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600">
              ٢. اختر الشكل الفني المطلوب في السؤال الوزاري:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  id: "essay" as ArtGenre,
                  label: "مقالة وزارية",
                  sub: "مقدمة وعرض وخاتمة",
                },
                {
                  id: "letter" as ArtGenre,
                  label: "رسالة شخصية",
                  sub: "عناصر الرسالة المترابطة",
                },
                {
                  id: "diary" as ArtGenre,
                  label: "مذكرات يومية",
                  sub: "سرد زمني ومشاعر",
                },
                {
                  id: "report" as ArtGenre,
                  label: "تقرير بحثي",
                  sub: "حقائق وتوثيق وتوصيات",
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGenre(item.id)}
                  className={`p-3 rounded-xl border text-right transition ${
                    genre === item.id
                      ? "bg-teal-50 border-teal-600 ring-2 ring-teal-500/20"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="font-bold text-xs text-slate-900">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {item.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* اختيار عنوان الموضوع من بنك الـ 35 موضوعاً أو كتابة موضوع مخصص */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              اختر من بنك الـ 35 موضوعاً وزارياً المعتمد:
            </label>
            <select
              value={
                MINISTRY_35_TOPICS.some((t) => t.title === topicTitle)
                  ? topicTitle
                  : "custom"
              }
              onChange={(e) => {
                if (e.target.value !== "custom") {
                  setTopicTitle(e.target.value);
                }
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {MINISTRY_35_TOPICS.map((t) => (
                <option key={t.id} value={t.title}>
                  {t.id}. {t.title} ({t.category})
                </option>
              ))}
              <option value="custom">-- موضوع وزاري مخصص --</option>
            </select>
          </div>

          <div className="md:col-span-7">
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              عنوان الموضوع الحالي (اكتبه في رأس الصفحة):
            </label>
            <div className="flex flex-wrap sm:flex-nowrap gap-2">
              <input
                type="text"
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                placeholder="اكتب عنوان الموضوع الوزاري هنا..."
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <button
                type="button"
                disabled={Boolean(aiLoadingAction)}
                onClick={() => handleAiAssist("generate_full_model", true)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold transition disabled:opacity-50"
              >
                {aiLoadingAction === "generate_full_model" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-700" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5 text-amber-600" />
                )}
                <span>نموذج علامة كاملة (AI)</span>
              </button>
            </div>
          </div>
        </div>

        {/* بطاقة إضاءة الموضوع الاختيارية (غير إجبارية) */}
        {matchedTopic && (
          <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <div className="font-extrabold text-emerald-950 flex items-center gap-2">
                <span>💡 شاهد وفكرة استئناسية اختيارية لهذا الموضوع:</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200 text-[10px]">
                  {matchedTopic.category}
                </span>
              </div>
              <p className="text-slate-700 leading-relaxed">
                {matchedTopic.suggestedWitness}
              </p>
            </div>
            <button
              type="button"
              onClick={() => insertSnippet(matchedTopic.suggestedWitness)}
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>أدرج في المحرر</span>
            </button>
          </div>
        )}

        {/* التبديل بين وضع المحرر النصي ووضع رفع صورتي خط اليد + محول الأفكار + المؤقت */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  inputMode === "text"
                    ? "bg-white text-emerald-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>أ) المحرر النصي الذكي</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMode("images")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition ${
                  inputMode === "images"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>ب) تصحيح خط اليد (صورتان OCR)</span>
              </button>
            </div>

            {inputMode === "text" && (
              <button
                type="button"
                onClick={() => setShowIdeaPolisher((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                  showIdeaPolisher
                    ? "bg-emerald-700 text-white border-emerald-800"
                    : "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                <Languages className="w-4 h-4" />
                <span>🧠 حوّل فكرتك العفوية إلى صياغة فصيحة بليغة</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 bg-slate-900 text-white px-4 py-2 rounded-xl">
            <Clock
              className={`w-4 h-4 ${
                timerRunning ? "text-amber-400 animate-pulse" : "text-emerald-400"
              }`}
            />
            <div className="text-xs">
              <span className="text-slate-400 ml-1.5">مؤقت الوزاري (30 د):</span>
              <span className="font-mono font-extrabold text-base tracking-wider text-amber-300">
                {formatTimer(timerSeconds)}
              </span>
            </div>
            <div className="flex items-center gap-1 mr-2">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
              >
                {timerRunning ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setTimerSeconds(30 * 60);
                }}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* مختبر تحويل الفكرة العفوية أو العامية إلى صياغة أدبية فصيحة */}
        {showIdeaPolisher && inputMode === "text" && (
          <div className="bg-gradient-to-l from-emerald-950 via-teal-950 to-slate-900 text-white rounded-2xl p-4 space-y-3 border border-emerald-500/40">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-amber-300 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  <span>
                    مختبر السبك البلاغي الفوري (اكتب الفكرة كما تخطر ببالك وسنصوغها لك بـ 3 مستويات أدبية فصيحة!)
                  </span>
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setShowIdeaPolisher(false)}
                className="text-xs text-slate-300 hover:text-white px-2 py-1"
              >
                إغلاق ✕
              </button>
            </div>

            <form
              onSubmit={handlePolishIdea}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={rawArabicIdea}
                onChange={(e) => setRawArabicIdea(e.target.value)}
                placeholder="مثال: الوقت مهم كثير بحياة الإنسان وإذا ضيعناه عالهاتف بنندم..."
                className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="submit"
                disabled={isPolishingIdea || !rawArabicIdea.trim()}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
              >
                {isPolishingIdea ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span>صُغها بفصاحة وبلاغة ✨</span>
              </button>
            </form>

            {polishedIdeaOutput && (
              <div className="bg-black/30 border border-white/15 rounded-xl p-3.5 space-y-2">
                <pre className="whitespace-pre-wrap font-serif text-sm text-slate-100 leading-8">
                  {polishedIdeaOutput}
                </pre>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => insertSnippet(polishedIdeaOutput)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
                  >
                    + إدراج في المحرر
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {inputMode === "text" ? (
        <div className="space-y-4">
          {/* شريط الإحصائيات اللحظي المعياري */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">عدد الأسطر التقديري</div>
              <div className="flex items-baseline justify-between mt-1">
                <span
                  className={`text-lg font-extrabold ${
                    liveStats.estimatedLines >= liveStats.minLinesTarget
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {liveStats.estimatedLines} / {liveStats.minLinesTarget}
                </span>
                <span className="text-[10px] font-semibold text-slate-500">
                  سطراً
                </span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">
                عدد الكلمات والفقرات
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-lg font-extrabold text-slate-800">
                  {liveStats.wordCount} كلمة
                </span>
                <span className="text-xs font-bold text-emerald-700">
                  {liveStats.paragraphCount} فقرات
                </span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">
                المسافة البادئة والعنوان
              </div>
              <div className="flex items-center justify-between mt-1">
                <span
                  className={`text-xs font-bold ${
                    liveStats.hasTitleLine ? "text-emerald-700" : "text-rose-600"
                  }`}
                >
                  {liveStats.hasTitleLine ? "✓ العنوان موجود" : "✗ أضف العنوان"}
                </span>
                <span className="text-[11px] text-slate-600 font-semibold">
                  بادئة: {liveStats.indentedParagraphsCount}
                </span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">علامات الترقيم</div>
              <div className="flex items-baseline justify-between mt-1">
                <span
                  className={`text-lg font-extrabold ${
                    liveStats.distinctPunctuation.length >= 2
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {liveStats.punctuationCount}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  ({liveStats.distinctPunctuation.join(" ") || "لا يوجد"})
                </span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">الأساليب الإنشائية</div>
              <div className="mt-1 truncate text-xs font-bold text-teal-700">
                {liveStats.inshaiStylesFound.length > 0
                  ? liveStats.inshaiStylesFound.join("، ")
                  : "استفهام / تعجب (اختياري)"}
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">التعبيرات البلاغية</div>
              <div className="mt-1 truncate text-xs font-bold text-emerald-700">
                {liveStats.artisticImagesFound.length > 0
                  ? `${liveStats.artisticImagesFound.length} صور ${
                      liveStats.witnessesFound ? "+ شاهد ✓" : ""
                    }`
                  : "أسلوب حر مترابط"}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* شريط التوليد الذكي المباشر عبر Gemini 2.5 Flash */}
            <div className="bg-gradient-to-l from-emerald-900/95 via-teal-900/95 to-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300 ml-1">
                <Bot className="w-4 h-4" />
                <span>توليد ذكي فوري (AI):</span>
              </span>

              {[
                { id: "generate_intro" as const, label: "✨ مقدمة" },
                { id: "generate_body1_witness" as const, label: "✨ عرض أول" },
                { id: "generate_body2_firas" as const, label: "✨ عرض ثانٍ" },
                { id: "generate_conclusion" as const, label: "✨ خاتمة" },
                {
                  id: "smart_continue_writing" as const,
                  label: "✍️ أكمل فكرتي بسطرين",
                },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  disabled={Boolean(aiLoadingAction)}
                  onClick={() => handleAiAssist(btn.id, false)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  {aiLoadingAction === btn.id && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-300" />
                  )}
                  <span>{btn.label}</span>
                </button>
              ))}

              <div className="mr-auto flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={
                    Boolean(aiLoadingAction) || editorText.trim().length < 5
                  }
                  onClick={() => handleAiAssist("fix_grammar_keep_voice", true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-400/20 hover:bg-teal-400/30 border border-teal-400/40 text-teal-100 text-xs font-extrabold transition disabled:opacity-40"
                >
                  {aiLoadingAction === "fix_grammar_keep_voice" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>دقّق الإملاء والهمزات فقط</span>
                </button>

                <button
                  type="button"
                  disabled={
                    Boolean(aiLoadingAction) || editorText.trim().length < 5
                  }
                  onClick={() => handleAiAssist("elevate_current_text", true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition disabled:opacity-40"
                >
                  {aiLoadingAction === "elevate_current_text" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>ترفيع نصّي بلاغياً</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border-b border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={insertNewIndentedParagraph}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                >
                  <AlignRight className="w-3.5 h-3.5" />
                  <span>فقرة جديدة + بادئة</span>
                </button>

                <span className="text-[11px] font-bold text-slate-500">
                  ترقيم:
                </span>
                {["،", "؛", ":", "« »", "؟", "!"].map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => insertSnippet(sym)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-emerald-50 text-slate-800 font-bold text-xs transition"
                  >
                    {sym}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() =>
                    insertSnippet(
                      `ومصداقُ ذلكَ ما جاءَ في محكمِ التنزيلِ حيثُ يقولُ اللهُ تعالى: «وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ».`
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold hover:bg-teal-100 transition"
                >
                  <Quote className="w-3.5 h-3.5" />
                  <span>+ شاهد اختياري</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {isSpeaking ? (
                  <button
                    type="button"
                    onClick={stopSpeaking}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
                  >
                    <Square className="w-3 h-3 fill-white" />
                    <span>إيقاف القراءة</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!editorText.trim()}
                    onClick={() => speakArabicText(editorText)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-emerald-50 text-emerald-800 text-xs font-bold disabled:opacity-40"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>استمع لنصّي</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setLinedPaperMode((v) => !v)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                    linedPaperMode
                      ? "bg-amber-50 border-amber-300 text-amber-900"
                      : "bg-white border-slate-300 text-slate-600"
                  }`}
                >
                  📄 دفتر مسطّر
                </button>

                {editorText.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => setEditorText("")}
                    className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-rose-50 text-rose-600 transition"
                    title="مسح المحرر"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* مساحة المحرر النصي المسطرة */}
            <div className="p-4 bg-[#fcfbf7]">
              <div className="relative rounded-xl border border-slate-300 bg-white shadow-inner overflow-hidden">
                {linedPaperMode && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-10 w-px bg-rose-300/75"
                  />
                )}
                <textarea
                  value={editorText}
                  onChange={(e) => setEditorText(e.target.value)}
                  rows={14}
                  dir="rtl"
                  style={
                    linedPaperMode
                      ? {
                          backgroundImage:
                            "repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, #e2e8f0 35px, #e2e8f0 36px)",
                          lineHeight: "36px",
                          paddingTop: "8px",
                        }
                      : undefined
                  }
                  placeholder={`اكتب العنوان في السطر الأول: ${topicTitle}\n\n    اترك مسافة بادئة أول الفقرة، ثم اكتب المقدمة المترابطة مع العنوان...\n\n    اكتب فقرات العرض بأفكار متسلسلة وجمل متماسكة تعالج الموضوع بعمق...\n\n    اكتب الخاتمة بتلخيص جميل وتوصية عملية ملهمة.`}
                  className={`w-full bg-transparent ${
                    linedPaperMode ? "pr-14 pl-5" : "p-5"
                  } font-serif text-lg text-slate-900 leading-9 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-y`}
                />
              </div>
            </div>

            {/* رادار الهمزات والألفاظ العامية اللحظي */}
            {liveStats.liveQuickFixes &&
              liveStats.liveQuickFixes.length > 0 && (
                <div className="mx-4 mb-4 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-amber-950 flex items-center gap-1.5">
                      <Feather className="w-4 h-4 text-amber-700" />
                      <span>
                        رادار الهمزات والفصاحة اللحظي ({liveStats.liveQuickFixes.length} تحسينات فورية):
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={applyAllQuickFixes}
                      className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
                    >
                      ✨ تصويب الكل بضغطة واحدة
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {liveStats.liveQuickFixes.map((qf, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() =>
                          applySingleQuickFix(qf.matchText, qf.replacement)
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 hover:border-emerald-400 text-xs transition"
                      >
                        <span className="line-through text-rose-600 font-bold">
                          {qf.matchText}
                        </span>
                        <span className="text-slate-400">←</span>
                        <span className="text-emerald-700 font-extrabold">
                          {qf.replacement}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          ({qf.reason})
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {errorMsg && (
              <div className="mx-4 mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="bg-slate-50 border-t border-slate-200 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span className="font-bold text-slate-700">
                  زوايا إثرائية مقترحة (اختيارية غير إجبارية):
                </span>
                {FIRAS_MAJDI_STRATEGY.map((ax) => {
                  const covered = liveStats.firasMajdiAxesFound.some((f) =>
                    f.includes(ax.code)
                  );
                  return (
                    <span
                      key={ax.code}
                      className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                        covered
                          ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                          : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {covered ? "✓ " : ""}
                      {ax.axisName}
                    </span>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleEvaluateText}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-l from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-bold text-sm shadow-md transition disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري إعادة التصحيح من جديد بالذكاء الاصطناعي...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {evalResult
                        ? "إعادة تصحيح الموضوع من جديد ("
                        : "تصحيح الموضوع بالذكاء الاصطناعي ("}
                      {scale === "grade11_15" ? "من 15" : "من 30"})
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>

          {evalResult && (
            <EvaluationReportView
              result={evalResult}
              subject="arabic"
              apiKey={apiKey}
              isFromImages={false}
              onReEvaluate={handleEvaluateText}
              onApplySingleFix={(orig, fixed) =>
                applySingleQuickFix(orig, fixed)
              }
              onApplyModelToEditor={(modelText) => {
                setEditorText(modelText);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </div>
      ) : (
        <ImageGraderModal
          topicTitle={topicTitle}
          scale={scale}
          genre={genre}
          apiKey={apiKey}
          onEvaluationComplete={(res) => {
            if (onScoreRecorded) onScoreRecorded(res);
          }}
          onApplyModelToEditor={(modelText) => {
            setEditorText(modelText);
            setInputMode("text");
          }}
        />
      )}
    </div>
  );
}
