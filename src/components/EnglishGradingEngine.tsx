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
  AlignLeft,
  Feather,
  Bot,
  Volume2,
  Square,
  Languages,
  CheckCircle2,
  BookOpen,
  Zap,
  ShieldCheck,
  PenTool,
  Layers,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
} from "lucide-react";
import {
  ENGLISH_35_MINISTRY_TOPICS,
  ENGLISH_ESSAY_SUBTYPES,
  ENGLISH_MODEL_TEMPLATES,
  ENGLISH_SPERS_STRATEGY,
  EnglishArtGenre,
  EnglishEssaySubType,
  EnglishGradingScale,
} from "@/data/englishMinistryKnowledgeBase";
import { analyzeLiveEnglishText } from "@/lib/englishMinistryAnalyzer";
import { EvaluationResult } from "@/lib/ministryAnalyzer";
import ImageGraderModal from "./ImageGraderModal";
import EvaluationReportView from "./EvaluationReportView";

interface EnglishGradingEngineProps {
  scale: EnglishGradingScale;
  setScale: (s: EnglishGradingScale) => void;
  genre: EnglishArtGenre;
  setGenre: (g: EnglishArtGenre) => void;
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

interface CustomTopicToolkit {
  arabicTitle: string;
  goldenHook: string;
  keyVocabulary: string[];
  proIdea?: string;
  conOrSolutionIdea?: string;
}

const CATEGORIZED_LINKERS: Record<
  "opening" | "addition" | "contrast" | "example" | "result" | "conclusion",
  { labelAr: string; items: string[] }
> = {
  opening: {
    labelAr: "مقدمات",
    items: [
      "It is widely acknowledged that",
      "Nowadays, an increasing number of people",
      "Over the past decade,",
      "First and foremost,",
    ],
  },
  addition: {
    labelAr: "إضافة",
    items: [
      "Furthermore,",
      "Moreover,",
      "In addition to this,",
      "Not only does this..., but it also",
    ],
  },
  contrast: {
    labelAr: "مقابلة وتناقض",
    items: [
      "On the other hand,",
      "However,",
      "Nevertheless,",
      "Despite these challenges,",
    ],
  },
  example: {
    labelAr: "تمثيل وتوضيح",
    items: [
      "For instance,",
      "For example,",
      "In particular,",
      "A clear illustration of this is",
    ],
  },
  result: {
    labelAr: "نتيجة وسبب",
    items: [
      "Consequently,",
      "Therefore,",
      "As a direct result,",
      "This inevitably leads to",
    ],
  },
  conclusion: {
    labelAr: "خاتمة ورأي",
    items: [
      "In conclusion, taking everything into account,",
      "All things considered, I firmly believe that",
      "To sum up,",
      "Ultimately, concerted efforts must be made to",
    ],
  },
};

export default function EnglishGradingEngine({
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
}: EnglishGradingEngineProps) {
  const [inputMode, setInputMode] = useState<"text" | "images">("text");
  const [essaySubType, setEssaySubType] =
    useState<EnglishEssaySubType>("for_against");
  const [showBlueprintDrawer, setShowBlueprintDrawer] = useState(false);
  const [showIdeaTranslator, setShowIdeaTranslator] = useState(false);
  const [ideaInput, setIdeaInput] = useState("");
  const [ideaTranslationOutput, setIdeaTranslationOutput] = useState<
    string | null
  >(null);
  const [isTranslatingIdea, setIsTranslatingIdea] = useState(false);

  const [customToolkit, setCustomToolkit] =
    useState<CustomTopicToolkit | null>(null);
  const [isGeneratingToolkit, setIsGeneratingToolkit] = useState(false);

  const [linkerCategory, setLinkerCategory] = useState<
    keyof typeof CATEGORIZED_LINKERS
  >("addition");
  const [linedPaperMode, setLinedPaperMode] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<1 | 0.85>(1);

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

  const speakEnglishText = (textToRead: string, customRate?: number) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    if (!textToRead.trim()) return;
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "en-GB";
    utterance.rate = customRate ?? speechRate;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  const matchedTopicObj = ENGLISH_35_MINISTRY_TOPICS.find(
    (t) => t.title.toLowerCase() === topicTitle.trim().toLowerCase()
  );

  // Sync suggested Essay Sub-Type automatically when switching to a known topic
  useEffect(() => {
    if (!matchedTopicObj) return;
    if (matchedTopicObj.polarity === "dual") {
      setEssaySubType("for_against");
    } else if (matchedTopicObj.polarity === "negative") {
      setEssaySubType("problem_solution");
    } else {
      setEssaySubType("opinion");
    }
  }, [matchedTopicObj]);

  const activeVocabList =
    matchedTopicObj?.keyVocabulary || customToolkit?.keyVocabulary || [];
  const activeGoldenHook =
    matchedTopicObj?.goldenHook || customToolkit?.goldenHook || "";
  const activeArabicTitle =
    matchedTopicObj?.arabicTitle || customToolkit?.arabicTitle || "";

  const liveStats = analyzeLiveEnglishText(editorText, topicTitle, genre);
  const currentBlueprint = ENGLISH_ESSAY_SUBTYPES[essaySubType];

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

  const insertGenreSkeleton = () => {
    if (genre === "letter") {
      setEditorText(`Dear Sir or Madam,

    I am writing to express my strong interest in / concern regarding ${topicTitle}.

    First and foremost, I would like to highlight that ... Furthermore, ...

    In light of the above, I kindly request / suggest that ... Thank you very much for your time and consideration. I look forward to hearing from you soon.

Yours faithfully,
[Your Name]`);
      return;
    }
    if (genre === "report") {
      setEditorText(`${topicTitle}

Introduction
    The aim of this report is to evaluate the current situation regarding ${topicTitle} and to propose practical recommendations for improvement.

Current Findings
    Recent observations indicate that ... Furthermore, ... However, one major challenge remains ...

Recommendations
    In light of these findings, it is strongly recommended that:
    1. Relevant authorities and schools should ...
    2. Awareness campaigns ought to be launched to ...

Conclusion
    To sum up, implementing these measures will significantly enhance outcomes in the near future.`);
      return;
    }
    if (genre === "article") {
      setEditorText(`${topicTitle}

    Have you ever wondered how ${topicTitle} shapes our daily lives and future ambitions? In today's fast-paced world, this topic has captured everyone's attention.

    First of all, experience clearly shows that ... For instance, ...

    Moreover, when individuals and communities work together, ...

    Ultimately, making wise choices today will pave the way for a brighter and more inspiring tomorrow!`);
      return;
    }
    setEditorText(currentBlueprint.skeletonGenerator(topicTitle));
  };

  const applySingleInlineFix = (matchText: string, fixReplacement: string) => {
    setEditorText((prev) => prev.replace(matchText, fixReplacement));
  };

  const applyAllInlineFixes = () => {
    setEditorText((prev) => {
      let updated = prev;
      for (const item of liveStats.liveInlineIssues) {
        updated = updated.replace(item.matchText, item.fixReplacement);
      }
      return updated;
    });
  };

  const replaceBasicWordWithC1 = (basicWord: string, c1Word: string) => {
    const regex = new RegExp(`\\b${basicWord}\\b`, "i");
    setEditorText((prev) => prev.replace(regex, c1Word));
  };

  const handleGenerateCustomToolkit = async () => {
    if (!topicTitle.trim() || isGeneratingToolkit) return;
    setIsGeneratingToolkit(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_topic_vocab_pack",
          topicTitle,
          subject: "english",
          apiKey,
        }),
      });
      const data = await res.json();
      if (res.ok && data.result) {
        let parsed: CustomTopicToolkit | null = null;
        try {
          if (typeof data.result === "object" && data.result !== null) {
            parsed = data.result as CustomTopicToolkit;
          } else if (typeof data.result === "string") {
            const cleanStr = data.result
              .replace(/```(?:json)?/gi, "")
              .replace(/```/g, "")
              .trim();
            parsed = JSON.parse(cleanStr) as CustomTopicToolkit;
          }
        } catch {
          // ignore json parse error
        }
        if (parsed && parsed.keyVocabulary && parsed.keyVocabulary.length > 0) {
          setCustomToolkit(parsed);
        }
      }
    } catch {
      setErrorMsg("تعذّر توليد خزنة المفردات المخصصة حالياً.");
    } finally {
      setIsGeneratingToolkit(false);
    }
  };

  const handleTranslateIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaInput.trim() || isTranslatingIdea) return;
    setIsTranslatingIdea(true);
    setIdeaTranslationOutput(null);
    try {
      const res = await fetch("/api/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "translate_and_upgrade_idea",
          topicTitle,
          ideaInput,
          subject: "english",
          apiKey,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذّر تحويل الفكرة.");
      setIdeaTranslationOutput(data.result);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ أثناء ترجمة الفكرة."
      );
    } finally {
      setIsTranslatingIdea(false);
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
          essaySubType,
          scale,
          currentText: editorText,
          subject: "english",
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
        const template =
          ENGLISH_MODEL_TEMPLATES[genre] || ENGLISH_MODEL_TEMPLATES.essay;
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
        "يرجى كتابة موضوع التعبير الإنجليزي أولاً أو الضغط على «توليد نموذج علامة كاملة (AI)» لتجربة المصحح."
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
          subject: "english",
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

  const cefrColor =
    liveStats.estimatedCefr === "C1"
      ? "bg-indigo-600 text-white"
      : liveStats.estimatedCefr === "B2"
      ? "bg-emerald-600 text-white"
      : liveStats.estimatedCefr === "B1"
      ? "bg-blue-600 text-white"
      : "bg-amber-500 text-slate-950";

  return (
    <div className="space-y-5">
      {/* ١. لوحة التحكم العليا: السلم + الفن الكتابي + نوع المقالة + اختيار الموضوع */}
      <div className="bg-white rounded-2xl border border-indigo-200/80 p-5 shadow-sm space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-slate-700">
              ١. اختر نظام تصحيح التعبير الإنجليزي الوزاري (English Writing Rubric):
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setScale("grade11_15")}
                className={`p-3 rounded-xl border text-right transition ${
                  scale === "grade11_15"
                    ? "bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">
                    الحادي عشر (High Note)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-indigo-600 text-white">
                    15 Marks
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  Content (6) • Organization (5) • Grammar & Lexis (4)
                </p>
              </button>

              <button
                type="button"
                onClick={() => setScale("tawjihi_30")}
                className={`p-3 rounded-xl border text-right transition ${
                  scale === "tawjihi_30"
                    ? "bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20"
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-sm text-slate-900">
                    التوجيهي الوزاري (Tawjihi)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-blue-700 text-white">
                    30 Marks
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 mt-1">
                  Content (10) • Coherence & Cohesion (10) • Grammar & Vocab (10)
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-extrabold text-slate-700">
              ٢. اختر الشكل الفني الإنجليزي المطلوب (English Writing Genre):
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                {
                  id: "essay" as EnglishArtGenre,
                  label: "Essay (مقالة)",
                  sub: "4 Types Available",
                },
                {
                  id: "letter" as EnglishArtGenre,
                  label: "Letter / Email",
                  sub: "Formal & Informal",
                },
                {
                  id: "report" as EnglishArtGenre,
                  label: "Report (تقرير)",
                  sub: "Headings & Findings",
                },
                {
                  id: "article" as EnglishArtGenre,
                  label: "Article (مقالة مجلة)",
                  sub: "Engaging Hook",
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGenre(item.id)}
                  className={`p-3 rounded-xl border text-right transition ${
                    genre === item.id
                      ? "bg-blue-50 border-blue-600 ring-2 ring-blue-500/20"
                      : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  <div className="font-extrabold text-xs text-slate-900">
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

        {/* شريط اختيار نوع المقالة الدقيق (Essay Sub-Type) + مخطط الهيكل التوجيهي */}
        <div className="bg-gradient-to-l from-indigo-50/90 via-blue-50/60 to-slate-50 rounded-xl border border-indigo-200/70 p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-950">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>
                  {genre === "essay"
                    ? "تخصيص مسار المقالة الوزارية (Essay Sub-Type):"
                    : `خطة البناء الفني لـ (${genre.toUpperCase()}):`}
                </span>
              </span>

              {genre === "essay" &&
                (
                  Object.keys(ENGLISH_ESSAY_SUBTYPES) as EnglishEssaySubType[]
                ).map((subKey) => {
                  const cfg = ENGLISH_ESSAY_SUBTYPES[subKey];
                  const active = essaySubType === subKey;
                  return (
                    <button
                      key={subKey}
                      type="button"
                      onClick={() => setEssaySubType(subKey)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-700 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-indigo-50"
                      }`}
                    >
                      {cfg.labelAr} ({cfg.labelEn})
                    </button>
                  );
                })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowBlueprintDrawer((v) => !v)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-indigo-200 text-indigo-800 hover:bg-indigo-50 text-xs font-bold transition"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>خطة الفقرات الـ 4</span>
                {showBlueprintDrawer ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={insertGenreSkeleton}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-extrabold transition shadow-xs"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>إدراج القالب التوجيهي المفرّغ في المحرر</span>
              </button>
            </div>
          </div>

          {showBlueprintDrawer && genre === "essay" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-indigo-200/60">
              {currentBlueprint.paragraphs.map((p, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-3 border border-indigo-100 space-y-1.5 flex flex-col justify-between"
                >
                  <div>
                    <div
                      dir="ltr"
                      className="font-extrabold text-xs text-indigo-900 text-left"
                    >
                      {p.title}
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {p.roleAr}
                    </p>
                    <p
                      dir="ltr"
                      className="text-[11px] font-mono text-slate-700 bg-slate-50 p-1.5 rounded border border-slate-100 mt-1.5 text-left"
                    >
                      {p.starterEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => insertSnippet(p.starterEn)}
                    className="w-full mt-1 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-[11px] transition"
                  >
                    + إدراج البداية في المحرر
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* اختيار الموضوع من بنك الـ 35 موضوعاً إنجليزياً أو كتابة عنوان حر */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-100">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              اختر من بنك الـ 35 موضوعاً وزارياً للغة الإنجليزية:
            </label>
            <select
              value={
                ENGLISH_35_MINISTRY_TOPICS.some((t) => t.title === topicTitle)
                  ? topicTitle
                  : "custom"
              }
              onChange={(e) => {
                if (e.target.value !== "custom") {
                  setTopicTitle(e.target.value);
                  setCustomToolkit(null);
                }
              }}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {ENGLISH_35_MINISTRY_TOPICS.map((t) => (
                <option key={t.id} value={t.title}>
                  {t.id}. {t.title} — ({t.arabicTitle})
                </option>
              ))}
              <option value="custom">
                -- Custom English Topic (موضوع مخصص) --
              </option>
            </select>
          </div>

          <div className="md:col-span-7">
            <label className="block text-xs font-bold text-slate-600 mb-1.5">
              English Essay Title (اكتبه في السطر الأول بحروف كبيرة Title Case):
            </label>
            <div className="flex flex-wrap sm:flex-nowrap gap-2">
              <input
                type="text"
                dir="ltr"
                value={topicTitle}
                onChange={(e) => setTopicTitle(e.target.value)}
                placeholder="Write your English essay title here..."
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-left"
              />
              <button
                type="button"
                disabled={Boolean(aiLoadingAction)}
                onClick={() => handleAiAssist("generate_full_model", true)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-extrabold transition disabled:opacity-50"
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

        {/* خزنة مفردات وأفكار الموضوع الذكية (Smart Topic Vocabulary & Hook Vault + Audio Pronunciation) */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 border border-indigo-500/30 shadow-inner">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-500/25 border border-indigo-400/30 text-indigo-200 text-xs font-extrabold">
                🎯 خزنة مفردات الموضوع (C1 Topic Vault)
              </span>
              {activeArabicTitle && (
                <span className="text-xs font-bold text-amber-300">
                  «{activeArabicTitle}»
                </span>
              )}
            </div>

            {!matchedTopicObj && (
              <button
                type="button"
                disabled={isGeneratingToolkit}
                onClick={handleGenerateCustomToolkit}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition disabled:opacity-50"
              >
                {isGeneratingToolkit ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>توليد مفردات وجملة مفتاحية لهذا الموضوع (AI)</span>
              </button>
            )}
          </div>

          {activeVocabList.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] text-slate-300 font-semibold">
                انقر على (🔊) لسماع النطق الصحيح، أو (+) لإدراج المتلازمة اللفظية في مقالتك (تضيء بالأخضر فور توظيفها!):
              </div>
              <div className="flex flex-wrap gap-2" dir="ltr">
                {activeVocabList.map((voc) => {
                  const usedInDraft = editorText
                    .toLowerCase()
                    .includes(voc.toLowerCase());
                  return (
                    <div
                      key={voc}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition ${
                        usedInDraft
                          ? "bg-emerald-500/25 border-emerald-400 text-emerald-200"
                          : "bg-white/10 border-white/15 text-white hover:bg-white/15"
                      }`}
                    >
                      {usedInDraft && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                      <span>{voc}</span>
                      <button
                        type="button"
                        onClick={() => speakEnglishText(voc, 0.9)}
                        className="p-0.5 rounded hover:bg-white/20 text-indigo-300"
                        title="استمع للنطق الإنجليزي"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertSnippet(voc)}
                        className="p-0.5 rounded hover:bg-white/20 text-amber-300"
                        title="إدراج في المحرر"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeGoldenHook && (
            <div className="bg-white/5 border border-white/10 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <span className="text-[11px] font-extrabold text-amber-300">
                  💡 جملة افتتاحية ذهبية مقترحة (Golden Hook):
                </span>
                <p
                  dir="ltr"
                  className="text-xs text-slate-100 font-medium text-left leading-relaxed"
                >
                  {activeGoldenHook}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => speakEnglishText(activeGoldenHook, 0.92)}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-indigo-200 inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>نطق</span>
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet(activeGoldenHook)}
                  className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>أدرج في المقدمة</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* التبديل بين وضع المحرر النصي الإنجليزي ووضع رفع صورتي خط اليد + زر مترجم الأفكار + المؤقت */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                  inputMode === "text"
                    ? "bg-white text-indigo-800 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>أ) المحرر الإنجليزي الذكي</span>
              </button>
              <button
                type="button"
                onClick={() => setInputMode("images")}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                  inputMode === "images"
                    ? "bg-indigo-600 text-white shadow-sm"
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
                onClick={() => setShowIdeaTranslator((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                  showIdeaTranslator
                    ? "bg-indigo-600 text-white border-indigo-700"
                    : "bg-indigo-50 text-indigo-900 border-indigo-200 hover:bg-indigo-100"
                }`}
              >
                <Languages className="w-4 h-4" />
                <span>🧠 حوّل فكرتك من العربي إلى جملة C1</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 bg-slate-900 text-white px-4 py-2 rounded-xl">
            <Clock
              className={`w-4 h-4 ${
                timerRunning ? "text-amber-400 animate-pulse" : "text-indigo-400"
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

        {/* درج مختبر تحويل الأفكار من العربي أو الإنجليزي البسيط إلى جمل B1 / B2 / C1 */}
        {showIdeaTranslator && inputMode === "text" && (
          <div className="bg-gradient-to-l from-indigo-950 via-blue-950 to-slate-900 text-white rounded-2xl p-4 space-y-3 border border-indigo-500/40">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-extrabold text-sm text-amber-300 flex items-center gap-2">
                  <Languages className="w-4 h-4" />
                  <span>
                    مختبر صياغة الأفكار الفوري (اكتب فكرتك بالعربي أو الإنجليزي البسيط وحوّلها لجملة أكاديمية C1!)
                  </span>
                </h4>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  مثال: «وسائل التواصل تقرب المسافات لكنها قد تسبب العزلة إذا أسيء استخدامها» أو «technology helps students learn fast»
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIdeaTranslator(false)}
                className="text-xs text-slate-300 hover:text-white px-2 py-1"
              >
                إغلاق ✕
              </button>
            </div>

            <form
              onSubmit={handleTranslateIdea}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={ideaInput}
                onChange={(e) => setIdeaInput(e.target.value)}
                placeholder="اكتب فكرتك هنا بالعربي أو الإنجليزي البسيط..."
                className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="submit"
                disabled={isTranslatingIdea || !ideaInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition disabled:opacity-50"
              >
                {isTranslatingIdea ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Zap className="w-4 h-4" />
                )}
                <span>حوّل إلى B1 / B2 / C1 ✨</span>
              </button>
            </form>

            {ideaTranslationOutput && (
              <div className="bg-black/30 border border-white/15 rounded-xl p-3.5 space-y-2">
                <pre
                  dir="ltr"
                  className="whitespace-pre-wrap font-sans text-xs text-slate-100 leading-relaxed text-left"
                >
                  {ideaTranslationOutput}
                </pre>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      const c1Match = ideaTranslationOutput.match(
                        /\[C1[^\]]*\]:?\s*(.+)/i
                      );
                      insertSnippet(
                        c1Match ? c1Match[1].trim() : ideaTranslationOutput
                      );
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs"
                  >
                    + إدراج صياغة C1 في المحرر مباشرة
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {inputMode === "text" ? (
        <div className="space-y-4">
          {/* ٢. لوحة القياس الاحترافية السداسية مع مؤشر CEFR اللحظي */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {/* مؤشر CEFR الحقيقي */}
            <div className="bg-white p-3 rounded-xl border border-indigo-200 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-500">
                  مستوى اللغة (CEFR)
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-black ${cefrColor}`}
                >
                  {liveStats.wordCount === 0 ? "—" : liveStats.estimatedCefr}
                </span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden mt-2">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 via-emerald-500 to-indigo-600 transition-all duration-300"
                  style={{ width: `${liveStats.cefrScore}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-500 mt-1 font-semibold">
                مؤشر القوة الأكاديمية: {liveStats.cefrScore}%
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">
                عدد الكلمات والجمل
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span
                  className={`text-lg font-extrabold ${
                    liveStats.wordCount >= liveStats.minWordsTarget
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }`}
                >
                  {liveStats.wordCount}/{liveStats.minWordsTarget}
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  {liveStats.sentenceCount} جمل
                </span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                متوسط الجملة: {liveStats.avgWordsPerSentence || 0} كلمة
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">الفقرات والأسطر</div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-lg font-extrabold text-slate-800">
                  {liveStats.paragraphCount} فقرات
                </span>
                <span className="text-xs font-bold text-indigo-700">
                  ~{liveStats.estimatedLines} سطراً
                </span>
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5">
                {liveStats.hasTitleLine ? "✓ العنوان موجود" : "✗ أضف العنوان"} •
                بادئة: {liveStats.indentedParagraphsCount}
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">
                التنوع اللفظي (Lexis)
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-lg font-extrabold text-indigo-700">
                  {liveStats.lexicalDiversityPct}%
                </span>
                <span className="text-[10px] font-bold text-slate-500">
                  تنوع المفردات
                </span>
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5 truncate">
                {liveStats.overusedBasicWords.length === 0
                  ? "✓ لا تكرار ركيك"
                  : `${liveStats.overusedBasicWords.length} كلمات قابلة للترقية`}
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">
                أدوات الربط (Linkers)
              </div>
              <div className="mt-1 truncate text-xs font-extrabold text-blue-700">
                {liveStats.cohesiveDevicesFound.length > 0
                  ? `${liveStats.cohesiveDevicesFound.length} روابط (${liveStats.cohesiveDevicesFound
                      .slice(0, 2)
                      .join(", ")})`
                  : "أضف Furthermore, However"}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                ترقيم: {liveStats.punctuationCount} علامة
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
              <div className="text-[11px] text-slate-500">
                تراكيب متقدمة (B2/C1)
              </div>
              <div className="mt-1 truncate text-xs font-extrabold text-emerald-700">
                {liveStats.advancedStructuresFound.length > 0
                  ? liveStats.advancedStructuresFound.join(" • ")
                  : "جرّب Passive / If / Not only"}
              </div>
              <div className="text-[10px] text-slate-400 mt-1">
                ملاحظات فورية: {liveStats.liveInlineIssues.length}
              </div>
            </div>
          </div>

          {/* ٣. صندوق المحرر الإنجليزي المتطور */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* شريط التوليد الذكي باللغة الإنجليزية عبر Gemini 2.5 Flash */}
            <div className="bg-gradient-to-l from-indigo-950 via-blue-950 to-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-300 ml-1">
                <Bot className="w-4 h-4" />
                <span>مساعد الكتابة الذكي (AI):</span>
              </span>

              {[
                { id: "generate_intro" as const, label: "✨ Intro" },
                { id: "generate_body1_witness" as const, label: "✨ Body 1 (PEEL)" },
                { id: "generate_body2_firas" as const, label: "✨ Body 2" },
                { id: "generate_conclusion" as const, label: "✨ Conclusion" },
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
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-300" />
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
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-400/40 text-emerald-200 text-xs font-extrabold transition disabled:opacity-40"
                  title="يصحح القواعد والإملاء والترقيم فقط دون تغيير كلماتك وأسلوبك"
                >
                  {aiLoadingAction === "fix_grammar_keep_voice" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-3.5 h-3.5" />
                  )}
                  <span>صحّح القواعد فقط (احفظ أسلوبي)</span>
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
                  <span>ترفيع شامل لمستوى C1</span>
                </button>
              </div>
            </div>

            {/* شريط الروابط المصنفة حسب الوظيفة + القارئ الصوتي + وضع الورقة المسطرة */}
            <div className="bg-slate-50 border-b border-slate-200 p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={insertNewIndentedParagraph}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 transition"
                  >
                    <AlignLeft className="w-3.5 h-3.5" />
                    <span>New Paragraph + Indent</span>
                  </button>

                  {(
                    Object.keys(CATEGORIZED_LINKERS) as Array<
                      keyof typeof CATEGORIZED_LINKERS
                    >
                  ).map((catKey) => (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => setLinkerCategory(catKey)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${
                        linkerCategory === catKey
                          ? "bg-blue-100 text-blue-900 border border-blue-300"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {CATEGORIZED_LINKERS[catKey].labelAr}
                    </button>
                  ))}
                </div>

                {/* أدوات الاستماع الصوتي وشكل دفتر الامتحان */}
                <div className="flex flex-wrap items-center gap-1.5">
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
                      onClick={() => speakEnglishText(editorText)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-indigo-50 text-indigo-800 text-xs font-bold disabled:opacity-40"
                      title="استمع لمقالتك بالنطق الإنجليزي لاكتشاف ركاكة الجمل سمعياً"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>استمع لمقالتي</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setSpeechRate((r) => (r === 1 ? 0.85 : 1))
                    }
                    className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-600"
                    title="سرعة النطق الصوتي"
                  >
                    {speechRate}x
                  </button>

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

              {/* أزرار الروابط الخاصة بالفئة المختارة */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1" dir="ltr">
                {CATEGORIZED_LINKERS[linkerCategory].items.map((linker) => (
                  <button
                    key={linker}
                    type="button"
                    onClick={() => insertSnippet(linker)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-indigo-50 hover:border-indigo-300 text-slate-800 font-semibold text-xs transition"
                  >
                    + {linker}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    insertSnippet(
                      `Not only does this play a pivotal role in daily life, but it also fosters sustainable progress.`
                    )
                  }
                  className="px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 font-bold text-xs hover:bg-indigo-100 transition"
                >
                  <Feather className="w-3 h-3 inline mr-1" />
                  + C1 Inversion Structure
                </button>
              </div>
            </div>

            {/* مساحة الكتابة الإنجليزية (مع محاكاة واقعية لدفتر الامتحان المسطّر وهامش أحمر يسار) */}
            <div className="p-4 bg-[#fcfbf7]">
              <div className="relative rounded-xl border border-slate-300 bg-white shadow-inner overflow-hidden">
                {linedPaperMode && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-10 w-px bg-rose-300/75"
                  />
                )}
                <textarea
                  value={editorText}
                  onChange={(e) => setEditorText(e.target.value)}
                  rows={15}
                  dir="ltr"
                  style={
                    linedPaperMode
                      ? {
                          backgroundImage:
                            "repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, #e2e8f0 31px, #e2e8f0 32px)",
                          lineHeight: "32px",
                          paddingTop: "8px",
                        }
                      : undefined
                  }
                  placeholder={`Write your Title on the first line: ${topicTitle}\n\n    Leave an indentation (4 spaces), then write Paragraph 1: Introduction (Hook + Background + Thesis)...\n\n    Paragraph 2: First Main Body Paragraph (Topic Sentence + Explanation + Real-life Example)...\n\n    Paragraph 3: Second Main Body Paragraph (Furthermore / On the other hand + Supporting Arguments)...\n\n    Paragraph 4: Conclusion (In conclusion, taking everything into account, ...).`}
                  className={`w-full bg-transparent ${
                    linedPaperMode ? "pl-14 pr-5" : "p-5"
                  } font-sans text-base text-slate-900 leading-8 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y text-left`}
                />
              </div>
            </div>

            {/* ٤. رادار التصحيح اللحظي للقواعد والترقيم (Live Inline Grammar & Mechanics Radar) */}
            {liveStats.liveInlineIssues.length > 0 && (
              <div className="mx-4 mb-3 p-3.5 rounded-xl bg-rose-50/90 border border-rose-200 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-rose-900 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                    <span>
                      رادار القواعد والإملاء اللحظي ({liveStats.liveInlineIssues.length} ملاحظات قابلة للإصلاح الفوري قبل التصحيح):
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={applyAllInlineFixes}
                    className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition"
                  >
                    ✨ إصلاح جميع الملاحظات بضغطة واحدة
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {liveStats.liveInlineIssues.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        applySingleInlineFix(item.matchText, item.fixReplacement)
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white border border-rose-200 hover:border-emerald-400 text-xs transition text-right"
                      title={item.issue}
                    >
                      <span
                        dir="ltr"
                        className="line-through text-rose-600 font-bold"
                      >
                        {item.matchText.trim()}
                      </span>
                      <span className="text-slate-400">←</span>
                      <span
                        dir="ltr"
                        className="text-emerald-700 font-extrabold"
                      >
                        {item.fixReplacement.trim()}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        ({item.issue})
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ٥. كاشف الكلمات البسيطة والمكررة وترفيعها بضغطة زر إلى C1 */}
            {liveStats.overusedBasicWords.length > 0 && (
              <div className="mx-4 mb-4 p-3.5 rounded-xl bg-indigo-50/80 border border-indigo-200 space-y-2">
                <div className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>
                    مختبر ترفيع المفردات البسيطة في نصك (A1/A2 → C1 Academic Swapper — انقر على أي بديل لاستبدالها فوراً):
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {liveStats.overusedBasicWords.slice(0, 4).map((item) => (
                    <div
                      key={item.word}
                      className="bg-white rounded-lg p-2.5 border border-indigo-100 flex flex-wrap items-center justify-between gap-2"
                    >
                      <div>
                        <span
                          dir="ltr"
                          className="font-extrabold text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200"
                        >
                          {item.word} (×{item.count})
                        </span>
                        <span className="text-[11px] text-slate-500 mr-2">
                          {item.arabicHint}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1" dir="ltr">
                        {item.c1Replacements.map((rep) => (
                          <button
                            key={rep}
                            type="button"
                            onClick={() =>
                              replaceBasicWordWithC1(item.word, rep)
                            }
                            className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition"
                          >
                            → {rep}
                          </button>
                        ))}
                      </div>
                    </div>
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
                  زوايا إثرائية مقترحة (SPERS — اختيارية):
                </span>
                {ENGLISH_SPERS_STRATEGY.map((ax) => {
                  const firstWord =
                    ax.code.split(" - ")[1]?.split(" ")[0] || "";
                  const covered = liveStats.spersAxesFound.some((f) =>
                    f.toLowerCase().includes(firstWord.toLowerCase())
                  );
                  return (
                    <span
                      key={ax.code}
                      className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${
                        covered
                          ? "bg-indigo-100 text-indigo-800 border border-indigo-300"
                          : "bg-slate-200/70 text-slate-500"
                      }`}
                    >
                      {covered ? "✓ " : ""}
                      {ax.code}
                    </span>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={isEvaluating}
                onClick={handleEvaluateText}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-l from-indigo-600 to-blue-700 hover:from-indigo-700 hover:to-blue-800 text-white font-extrabold text-sm shadow-md transition disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>جاري فحص وتقييم التعبير الإنجليزي من جديد...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {evalResult
                        ? "إعادة تصحيح الموضوع الإنجليزي من جديد ("
                        : "تصحيح الموضوع الإنجليزي بالذكاء الاصطناعي ("}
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
              subject="english"
              apiKey={apiKey}
              isFromImages={false}
              onReEvaluate={handleEvaluateText}
              onApplySingleFix={(orig, fixed) =>
                applySingleInlineFix(orig, fixed)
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
          subject="english"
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
