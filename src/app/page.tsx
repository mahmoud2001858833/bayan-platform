"use client";

import React, { useEffect, useState } from "react";
import {
  Feather,
  Bot,
  CalendarCheck,
  BookOpen,
  Flame,
  KeyRound,
  Bell,
  Sparkles,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Award,
  Languages,
  Compass,
  FileDown,
} from "lucide-react";
import {
  ArtGenre,
  GradingScale,
  MINISTRY_35_TOPICS,
} from "@/data/ministryKnowledgeBase";
import {
  EnglishArtGenre,
  ENGLISH_35_MINISTRY_TOPICS,
} from "@/data/englishMinistryKnowledgeBase";
import GradingEngine from "@/components/GradingEngine";
import EnglishGradingEngine from "@/components/EnglishGradingEngine";
import MinistryChatCoach from "@/components/MinistryChatCoach";
import WritingScheduler, { ScheduledTask } from "@/components/WritingScheduler";
import ReferenceGuides from "@/components/ReferenceGuides";
import EnglishReferenceGuides from "@/components/EnglishReferenceGuides";
import DailyExpressionAndWheel from "@/components/DailyExpressionAndWheel";
import { EvaluationResult } from "@/lib/ministryAnalyzer";

const DEFAULT_ARABIC_SCHEDULE_TASKS: ScheduledTask[] = [
  {
    id: "init-ar-1",
    topicTitle: "أهمية الاعتدال في الإنفاق من غير إسراف أو بخل",
    genre: "essay",
    scale: "tawjihi_30",
    scheduledDate: new Date().toISOString().split("T")[0],
    scheduledTime: "17:00",
    status: "scheduled",
  },
  {
    id: "init-ar-2",
    topicTitle: "الذكاء الاصطناعي ثورة علمية تغير وجه العالم",
    genre: "essay",
    scale: "grade11_15",
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    scheduledTime: "18:30",
    status: "scheduled",
  },
  {
    id: "init-ar-3",
    topicTitle: "سعادة المرء في عطائه",
    genre: "essay",
    scale: "tawjihi_30",
    scheduledDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    scheduledTime: "16:00",
    status: "completed",
    scoreEarned: 28,
    scoreMax: 30,
    ideasEarned: 10,
    stylesEarned: 9,
    languageEarned: 9,
    completedAt: "أمس",
  },
];

const DEFAULT_ENGLISH_SCHEDULE_TASKS: ScheduledTask[] = [
  {
    id: "init-en-1",
    topicTitle:
      "The Impact of Artificial Intelligence on Future Jobs and Education",
    genre: "essay",
    scale: "tawjihi_30",
    scheduledDate: new Date().toISOString().split("T")[0],
    scheduledTime: "17:30",
    status: "scheduled",
  },
  {
    id: "init-en-2",
    topicTitle:
      "A Report on Improving Digital Learning Facilities in Jordanian Schools",
    genre: "report",
    scale: "grade11_15",
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    scheduledTime: "19:00",
    status: "scheduled",
  },
  {
    id: "init-en-3",
    topicTitle: "Online Distance Learning vs. Traditional Classroom Education",
    genre: "essay",
    scale: "tawjihi_30",
    scheduledDate: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    scheduledTime: "16:00",
    status: "completed",
    scoreEarned: 28,
    scoreMax: 30,
    ideasEarned: 10,
    stylesEarned: 9,
    languageEarned: 9,
    completedAt: "أمس",
  },
];

export default function BayanPlatformPage() {
  const [subject, setSubject] = useState<"arabic" | "english">("arabic");
  const [activeTab, setActiveTab] = useState<
    "grader" | "coach" | "scheduler" | "guides" | "daily_wheel"
  >("grader");

  // حالة اللغة العربية
  const [scale, setScale] = useState<GradingScale>("tawjihi_30");
  const [genre, setGenre] = useState<ArtGenre>("essay");
  const [topicTitle, setTopicTitle] = useState<string>(
    MINISTRY_35_TOPICS[16].title
  );
  const [editorText, setEditorText] = useState<string>("");
  const [tasks, setTasks] = useState<ScheduledTask[]>(
    DEFAULT_ARABIC_SCHEDULE_TASKS
  );

  // حالة اللغة الإنجليزية
  const [englishScale, setEnglishScale] = useState<GradingScale>("tawjihi_30");
  const [englishGenre, setEnglishGenre] = useState<EnglishArtGenre>("essay");
  const [englishTopicTitle, setEnglishTopicTitle] = useState<string>(
    ENGLISH_35_MINISTRY_TOPICS[0].title
  );
  const [englishEditorText, setEnglishEditorText] = useState<string>("");
  const [englishTasks, setEnglishTasks] = useState<ScheduledTask[]>(
    DEFAULT_ENGLISH_SCHEDULE_TASKS
  );

  const [timerSeconds, setTimerSeconds] = useState<number>(30 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  const [showSideCoach, setShowSideCoach] = useState<boolean>(true);
  const [streakDays, setStreakDays] = useState<number>(4);

  const [apiKey, setApiKey] = useState<string>("");
  const [showApiModal, setShowApiModal] = useState<boolean>(false);
  const [tempKeyInput, setTempKeyInput] = useState<string>("");
  const [hydrated, setHydrated] = useState<boolean>(false);

  const isEnglish = subject === "english";

  useEffect(() => {
    try {
      const savedSubject = localStorage.getItem("bayan_subject");
      if (savedSubject === "arabic" || savedSubject === "english") {
        setSubject(savedSubject);
      }

      const savedSchedule = localStorage.getItem("bayan_schedule");
      if (savedSchedule) {
        const parsed = JSON.parse(savedSchedule);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTasks(parsed);
        }
      }
      const savedEnglishSchedule = localStorage.getItem(
        "bayan_english_schedule"
      );
      if (savedEnglishSchedule) {
        const parsedEn = JSON.parse(savedEnglishSchedule);
        if (Array.isArray(parsedEn) && parsedEn.length > 0) {
          setEnglishTasks(parsedEn);
        }
      }

      const savedDraft = localStorage.getItem("bayan_editor_draft");
      if (savedDraft) {
        setEditorText(savedDraft);
      }
      const savedEnglishDraft = localStorage.getItem(
        "bayan_english_editor_draft"
      );
      if (savedEnglishDraft) {
        setEnglishEditorText(savedEnglishDraft);
      }

      const savedStreak = localStorage.getItem("bayan_streak");
      if (savedStreak) {
        setStreakDays(Number(savedStreak) || 4);
      }
      const savedKey = localStorage.getItem("bayan_gemini_api_key");
      if (savedKey) {
        setApiKey(savedKey);
        setTempKeyInput(savedKey);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("bayan_subject", subject);
    } catch {
      // ignore
    }
  }, [subject, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("bayan_schedule", JSON.stringify(tasks));
    } catch {
      // ignore
    }
  }, [tasks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        "bayan_english_schedule",
        JSON.stringify(englishTasks)
      );
    } catch {
      // ignore
    }
  }, [englishTasks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("bayan_editor_draft", editorText);
    } catch {
      // ignore
    }
  }, [editorText, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("bayan_english_editor_draft", englishEditorText);
    } catch {
      // ignore
    }
  }, [englishEditorText, hydrated]);

  const handleArabicScoreRecorded = (result: EvaluationResult) => {
    setTasks((prev) => {
      const existingIndex = prev.findIndex(
        (t) =>
          t.status !== "completed" &&
          t.topicTitle.trim() === result.topicTitle.trim()
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          status: "completed",
          scoreEarned: result.totalEarned,
          scoreMax: result.totalMax,
          ideasEarned: result.ideasScore.earned,
          stylesEarned: result.stylesScore.earned,
          languageEarned: result.languageScore.earned,
          completedAt: new Date().toLocaleDateString("ar-JO"),
        };
        return updated;
      }

      const newCompleted: ScheduledTask = {
        id: `completed-ar-${Date.now()}`,
        topicTitle: result.topicTitle,
        genre: result.genre,
        scale: result.scale,
        scheduledDate: new Date().toISOString().split("T")[0],
        scheduledTime: new Date().toTimeString().slice(0, 5),
        status: "completed",
        scoreEarned: result.totalEarned,
        scoreMax: result.totalMax,
        ideasEarned: result.ideasScore.earned,
        stylesEarned: result.stylesScore.earned,
        languageEarned: result.languageScore.earned,
        completedAt: "اليوم",
      };
      return [newCompleted, ...prev];
    });

    incrementStreak();
  };

  const handleEnglishScoreRecorded = (result: EvaluationResult) => {
    setEnglishTasks((prev) => {
      const existingIndex = prev.findIndex(
        (t) =>
          t.status !== "completed" &&
          t.topicTitle.trim().toLowerCase() ===
            result.topicTitle.trim().toLowerCase()
      );

      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          status: "completed",
          scoreEarned: result.totalEarned,
          scoreMax: result.totalMax,
          ideasEarned: result.ideasScore.earned,
          stylesEarned: result.stylesScore.earned,
          languageEarned: result.languageScore.earned,
          completedAt: new Date().toLocaleDateString("ar-JO"),
        };
        return updated;
      }

      const newCompleted: ScheduledTask = {
        id: `completed-en-${Date.now()}`,
        topicTitle: result.topicTitle,
        genre: result.genre,
        scale: result.scale,
        scheduledDate: new Date().toISOString().split("T")[0],
        scheduledTime: new Date().toTimeString().slice(0, 5),
        status: "completed",
        scoreEarned: result.totalEarned,
        scoreMax: result.totalMax,
        ideasEarned: result.ideasScore.earned,
        stylesEarned: result.stylesScore.earned,
        languageEarned: result.languageScore.earned,
        completedAt: "Today",
      };
      return [newCompleted, ...prev];
    });

    incrementStreak();
  };

  const incrementStreak = () => {
    setStreakDays((s) => {
      const next = s + 1;
      try {
        localStorage.setItem("bayan_streak", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleStartTaskInEditor = (task: ScheduledTask) => {
    if (isEnglish) {
      setEnglishTopicTitle(task.topicTitle);
      setEnglishGenre(task.genre as EnglishArtGenre);
      setEnglishScale(task.scale);
    } else {
      setTopicTitle(task.topicTitle);
      setGenre(task.genre as ArtGenre);
      setScale(task.scale);
    }
    setTimerSeconds(30 * 60);
    setTimerRunning(true);
    setActiveTab("grader");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = tempKeyInput.trim();
    setApiKey(cleaned);
    try {
      localStorage.setItem("bayan_gemini_api_key", cleaned);
    } catch {
      // ignore
    }
    setShowApiModal(false);
  };

  const currentTasks = isEnglish ? englishTasks : tasks;
  const pendingToday = currentTasks.filter(
    (t) =>
      t.status !== "completed" &&
      t.scheduledDate <= new Date().toISOString().split("T")[0]
  );

  return (
    <div className="min-h-screen flex flex-col">
      {/* الشريط التذكيري العلوي بالمهام المستحقة */}
      {pendingToday.length > 0 && (
        <div
          className={`bg-gradient-to-l ${
            isEnglish
              ? "from-amber-500 via-indigo-600 to-slate-900"
              : "from-amber-500 via-orange-500 to-emerald-800"
          } text-white px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 animate-bounce" />
            <span>
              تذكير جدول بَيَان ({isEnglish ? "English" : "عربي"}): لديك موضوع مستحق اليوم «
              {pendingToday[0].topicTitle}» (الساعة {pendingToday[0].scheduledTime})
            </span>
          </div>
          <button
            type="button"
            onClick={() => handleStartTaskInEditor(pendingToday[0])}
            className="px-3 py-1 rounded-full bg-white text-slate-900 hover:bg-amber-50 font-extrabold text-[11px] transition"
          >
            افتح في المحرر وشغّل مؤقت 30 دقيقة ←
          </button>
        </div>
      )}

      {/* الهيدر الرئيسي لمنصة بَيَان */}
      <header
        className={`bg-gradient-to-l ${
          isEnglish
            ? "from-slate-900 via-indigo-950 to-blue-950 border-indigo-800/40"
            : "from-slate-900 via-emerald-950 to-teal-950 border-emerald-800/40"
        } text-white border-b sticky top-0 z-30 shadow-md transition-colors`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col gap-3">
          {/* الصف الأول: الشعار + محول المادة (عربي / إنجليزي) + حالة الاتصال */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${
                  isEnglish
                    ? "from-indigo-400 to-blue-600 shadow-indigo-950/50"
                    : "from-emerald-400 to-teal-600 shadow-emerald-950/50"
                } flex items-center justify-center shadow-lg border border-white/20`}
              >
                <Feather className="w-6 h-6 text-slate-950" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    {isEnglish
                      ? "منصة بَيَان | Bayan English Writing"
                      : "منصة بَيَان | التعبير الوزاري العربي"}
                  </h1>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                      isEnglish
                        ? "bg-indigo-500/20 border-indigo-400/30 text-indigo-200"
                        : "bg-emerald-500/20 border-emerald-400/30 text-emerald-300"
                    }`}
                  >
                    {isEnglish
                      ? "High Note (Grade 11) & Tawjihi Action Pack • Jordan MoE"
                      : "وزارة التربية والتعليم الأردنية • التوجيهي والحادي عشر"}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  {isEnglish
                    ? "المصحح الوزاري المزدوج للـ Free Writing الإنجليزي (Ideas ف • Organisation س • Language ل + فحص صورتي خط اليد OCR)"
                    : "المساعد الذكي والمصحح الوزاري المزدوج للتعبير العربي (نصي + فحص صورتي خط اليد OCR)"}
                </p>
              </div>
            </div>

            {/* محول المادة الرئيسي: اللغة العربية <-> اللغة الإنجليزية */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center bg-black/35 p-1 rounded-2xl border border-white/15 shadow-inner">
                <span className="px-2.5 py-1 text-[11px] font-bold text-slate-300 flex items-center gap-1">
                  <Languages className="w-3.5 h-3.5 text-amber-400" />
                  <span>المادة:</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSubject("arabic")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 ${
                    !isEnglish
                      ? "bg-emerald-500 text-slate-950 shadow-sm"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <span>🇯🇴</span>
                  <span>اللغة العربية (تعبير)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSubject("english")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 ${
                    isEnglish
                      ? "bg-indigo-500 text-white shadow-sm"
                      : "text-slate-200 hover:bg-white/10"
                  }`}
                >
                  <span>🇬🇧</span>
                  <span>English Language (Writing)</span>
                </button>
              </div>

              <div
                onClick={() => setActiveTab("scheduler")}
                className="cursor-pointer flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/30 text-amber-300 px-3 py-2 rounded-xl text-xs font-extrabold"
                title="أيام الالتزام المتتالية في كتابة التعبير"
              >
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span>{streakDays} أيام التزام</span>
              </div>

              <a
                href="/bayan-platform-complete-documentation.pdf"
                download="Bayan-Platform-Complete-Documentation.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-extrabold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition shadow-sm"
                title="تحميل الدليل التوثيقي الهندسي والبرمجي الشامل للمنصة بصيغة PDF"
              >
                <FileDown className="w-3.5 h-3.5 text-amber-300" />
                <span>تحميل التوثيق الشامل (PDF)</span>
              </a>

              <button
                type="button"
                onClick={() => setShowApiModal(true)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition ${
                  isEnglish
                    ? "bg-indigo-500/20 border-indigo-400/40 text-indigo-200 hover:bg-indigo-500/30"
                    : "bg-emerald-500/20 border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/30"
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Gemini 2.5 Flash متصل ✓</span>
              </button>
            </div>
          </div>

          {/* الصف الثاني: التبويبات الـ 4 */}
          <div className="flex items-center justify-center border-t border-white/10 pt-2.5">
            <nav className="flex flex-wrap items-center justify-center gap-1.5 bg-white/10 p-1.5 rounded-2xl border border-white/10">
              {[
                {
                  id: "grader" as const,
                  label: isEnglish
                    ? "١. المصحح الإنجليزي (Text + 2-Page OCR)"
                    : "١. المصحح الوزاري (نص + صورتان)",
                  icon: Sparkles,
                },
                {
                  id: "coach" as const,
                  label: isEnglish
                    ? "٢. المعلّم الذكي (English Writing Coach)"
                    : "٢. الشات الذكي المعياري",
                  icon: Bot,
                },
                {
                  id: "scheduler" as const,
                  label: isEnglish
                    ? "٣. جدولة مواضيع الإنجليزي"
                    : "٣. الجدولة ولوحة المهام",
                  icon: CalendarCheck,
                  badge: pendingToday.length,
                },
                {
                  id: "guides" as const,
                  label: isEnglish
                    ? "٤. الجداول المرجعية و35 موضوعاً إنجليزياً"
                    : "٤. الجداول المرجعية والـ 35 موضوعاً",
                  icon: BookOpen,
                },
                {
                  id: "daily_wheel" as const,
                  label: isEnglish
                    ? "٥. العبارة اليومية وعجلة المواضيع 🎡"
                    : "٥. العبارة اليومية وعجلة المواضيع 🎡",
                  icon: Compass,
                },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? isEnglish
                          ? "bg-indigo-500 text-white shadow-sm font-extrabold"
                          : "bg-emerald-500 text-slate-950 shadow-sm font-extrabold"
                        : "text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                    {tab.badge ? (
                      <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-400 text-slate-950 font-black">
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "grader" && (
          <div className="space-y-4">
            {/* شريط العبارة اليومية الذهبية + زر عجلة اختيار الموضوع العشوائي */}
            <DailyExpressionAndWheel
              subject={subject}
              apiKey={apiKey}
              compactBanner={true}
              onOpenFullTab={() => setActiveTab("daily_wheel")}
              onInsertExpressionIntoEditor={(phrase) => {
                if (isEnglish) {
                  setEnglishEditorText((prev) =>
                    prev ? `${prev} ${phrase}` : `${englishTopicTitle}\n\n    ${phrase}`
                  );
                } else {
                  setEditorText((prev) =>
                    prev ? `${prev} ${phrase}` : `${topicTitle}\n\n    ${phrase}`
                  );
                }
              }}
              onSelectRandomTopic={(randomTitle, randomGenre) => {
                if (isEnglish) {
                  setEnglishTopicTitle(randomTitle);
                  if (randomGenre) setEnglishGenre(randomGenre);
                } else {
                  setTopicTitle(randomTitle);
                }
              }}
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                <Award
                  className={`w-4 h-4 ${
                    isEnglish ? "text-indigo-600" : "text-emerald-600"
                  }`}
                />
                <span>
                  {isEnglish
                    ? "اكتب موضوعك باللغة الإنجليزية أو استعن بالتوليد الذكي (C1)، أو بدّل إلى «تصحيح دفتر خط اليد الإنجليزي (صورتان)»"
                    : "يمكنك الكتابة والتوليد الذكي في المحرر أو التبديل إلى «تصحيح عبر رفع الصور (خط اليد - صورتان)»"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowSideCoach((s) => !s)}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition shadow-2xs"
              >
                {showSideCoach ? (
                  <>
                    <PanelLeftClose
                      className={`w-4 h-4 ${
                        isEnglish ? "text-indigo-600" : "text-emerald-600"
                      }`}
                    />
                    <span>إخفاء الشريط الجانبي للمعلّم الذكي</span>
                  </>
                ) : (
                  <>
                    <PanelLeftOpen
                      className={`w-4 h-4 ${
                        isEnglish ? "text-indigo-600" : "text-emerald-600"
                      }`}
                    />
                    <span>إظهار المعلّم الذكي بجانب المحرر</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className={showSideCoach ? "xl:col-span-8" : "xl:col-span-12"}>
                {isEnglish ? (
                  <EnglishGradingEngine
                    scale={englishScale}
                    setScale={setEnglishScale}
                    genre={englishGenre}
                    setGenre={setEnglishGenre}
                    topicTitle={englishTopicTitle}
                    setTopicTitle={setEnglishTopicTitle}
                    editorText={englishEditorText}
                    setEditorText={setEnglishEditorText}
                    timerSeconds={timerSeconds}
                    setTimerSeconds={setTimerSeconds}
                    timerRunning={timerRunning}
                    setTimerRunning={setTimerRunning}
                    apiKey={apiKey}
                    onScoreRecorded={handleEnglishScoreRecorded}
                  />
                ) : (
                  <GradingEngine
                    scale={scale}
                    setScale={setScale}
                    genre={genre}
                    setGenre={setGenre}
                    topicTitle={topicTitle}
                    setTopicTitle={setTopicTitle}
                    editorText={editorText}
                    setEditorText={setEditorText}
                    timerSeconds={timerSeconds}
                    setTimerSeconds={setTimerSeconds}
                    timerRunning={timerRunning}
                    setTimerRunning={setTimerRunning}
                    apiKey={apiKey}
                    onScoreRecorded={handleArabicScoreRecorded}
                  />
                )}
              </div>

              {showSideCoach && (
                <div className="xl:col-span-4 sticky top-24">
                  <MinistryChatCoach
                    subject={subject}
                    currentTopic={isEnglish ? englishTopicTitle : topicTitle}
                    scale={isEnglish ? englishScale : scale}
                    editorText={isEnglish ? englishEditorText : editorText}
                    apiKey={apiKey}
                    compact={true}
                    onInsertIntoEditor={(snippet) => {
                      if (isEnglish) {
                        setEnglishEditorText((prev) =>
                          prev ? `${prev}\n\n${snippet}` : snippet
                        );
                      } else {
                        setEditorText((prev) =>
                          prev ? `${prev}\n\n${snippet}` : snippet
                        );
                      }
                    }}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "coach" && (
          <div className="max-w-4xl mx-auto">
            <MinistryChatCoach
              subject={subject}
              currentTopic={isEnglish ? englishTopicTitle : topicTitle}
              scale={isEnglish ? englishScale : scale}
              editorText={isEnglish ? englishEditorText : editorText}
              apiKey={apiKey}
              compact={false}
              onInsertIntoEditor={(snippet) => {
                if (isEnglish) {
                  setEnglishEditorText((prev) =>
                    prev ? `${prev}\n\n${snippet}` : snippet
                  );
                } else {
                  setEditorText((prev) =>
                    prev ? `${prev}\n\n${snippet}` : snippet
                  );
                }
                setActiveTab("grader");
              }}
            />
          </div>
        )}

        {activeTab === "scheduler" && (
          <WritingScheduler
            subject={subject}
            tasks={isEnglish ? englishTasks : tasks}
            setTasks={isEnglish ? setEnglishTasks : setTasks}
            streakDays={streakDays}
            onStartTaskInEditor={handleStartTaskInEditor}
          />
        )}

        {activeTab === "guides" &&
          (isEnglish ? (
            <EnglishReferenceGuides
              onSelectTopicForPractice={(selectedTitle: string) => {
                setEnglishTopicTitle(selectedTitle);
                const matched = ENGLISH_35_MINISTRY_TOPICS.find(
                  (t) => t.title === selectedTitle
                );
                if (matched) {
                  setEnglishGenre(matched.suggestedGenre);
                }
                setActiveTab("grader");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ) : (
            <ReferenceGuides
              onSelectTopicForPractice={(selectedTitle) => {
                setTopicTitle(selectedTitle);
                setActiveTab("grader");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          ))}

        {activeTab === "daily_wheel" && (
          <DailyExpressionAndWheel
            subject={subject}
            apiKey={apiKey}
            compactBanner={false}
            onInsertExpressionIntoEditor={(phrase) => {
              if (isEnglish) {
                setEnglishEditorText((prev) =>
                  prev ? `${prev} ${phrase}` : `${englishTopicTitle}\n\n    ${phrase}`
                );
              } else {
                setEditorText((prev) =>
                  prev ? `${prev} ${phrase}` : `${topicTitle}\n\n    ${phrase}`
                );
              }
              setActiveTab("grader");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onSelectRandomTopic={(randomTitle, randomGenre) => {
              if (isEnglish) {
                setEnglishTopicTitle(randomTitle);
                if (randomGenre) setEnglishGenre(randomGenre);
              } else {
                setTopicTitle(randomTitle);
              }
              setActiveTab("grader");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 py-4 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="font-bold text-slate-700">
            {isEnglish
              ? "منصة بَيَان للكتابة الوزارية الإنجليزية — مصممة وفق معايير وزارة التربية والتعليم الأردنية (High Note Grade 11 & Tawjihi Action Pack)"
              : "منصة بَيَان الوزارية للتعبير العربي — مصممة وفق معايير وزارة التربية والتعليم الأردنية (التوجيهي والحادي عشر)"}
          </div>
          <div>
            {isEnglish
              ? "Ideas (ف) • Organisation & Cohesion (س) • Language & Mechanics (ل) • SPERS + PEEL Strategy • 2-Page OCR"
              : "الأفكار (ف) • الأساليب (س) • اللغة (ل) • استراتيجية «فراس مجدي درس إعلام» • فحص صورتي خط اليد"}
          </div>
        </div>
      </footer>

      {showApiModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-emerald-600" />
                <span>إعداد مفتاح الذكاء الاصطناعي (Gemini / OpenRouter)</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                إغلاق ✕
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              المنصة متصلة حالياً بـ <strong>Gemini 2.5 Flash</strong> تلقائياً عبر إعدادات الخادم (
              <code>.env.local</code>). يمكنك أيضاً وضع مفتاح مخصص هنا (
              <code>AIza...</code> أو <code>sk-or-v1-...</code>) إن رغبت.
            </p>

            <form onSubmit={saveApiKey} className="space-y-3">
              <input
                type="password"
                value={tempKeyInput}
                onChange={(e) => setTempKeyInput(e.target.value)}
                placeholder="اتركه فارغاً لاستخدام المفتاح المدمج في السيرفر..."
                dir="ltr"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowApiModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>حفظ الإعدادات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
