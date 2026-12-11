"use client";

import React, { useEffect, useState } from "react";
import {
  Feather,
  Bot,
  CalendarCheck,
  BookOpen,
  Flame,
  Bell,
  Sparkles,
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
import AlthrowBar from "@/components/AlthrowBar";
import EnglishGradingEngine from "@/components/EnglishGradingEngine";
import MinistryChatCoach from "@/components/MinistryChatCoach";
import WritingScheduler, { ScheduledTask } from "@/components/WritingScheduler";
import ReferenceGuides from "@/components/ReferenceGuides";
import EnglishReferenceGuides from "@/components/EnglishReferenceGuides";
import DailyExpressionAndWheel from "@/components/DailyExpressionAndWheel";
import { EvaluationResult } from "@/lib/ministryAnalyzer";

// يبدأ جدول الطالب فارغاً: المهام يضيفها بنفسه، والمنجزة تُسجَّل بعد كل تصحيح حقيقي
const DEFAULT_ARABIC_SCHEDULE_TASKS: ScheduledTask[] = [];
const DEFAULT_ENGLISH_SCHEDULE_TASKS: ScheduledTask[] = [];

const todayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Amman" }).format(new Date());
const yesterdayKey = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Amman" }).format(new Date(Date.now() - 86400000));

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
  const [streakDays, setStreakDays] = useState<number>(0);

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
        // المهام التجريبية القديمة (init-*) لم تكن من الطالب: تُحذف
        if (Array.isArray(parsed)) {
          setTasks(parsed.filter((t: ScheduledTask) => !String(t.id).startsWith("init-")));
        }
      }
      const savedEnglishSchedule = localStorage.getItem(
        "bayan_english_schedule"
      );
      if (savedEnglishSchedule) {
        const parsedEn = JSON.parse(savedEnglishSchedule);
        if (Array.isArray(parsedEn)) {
          setEnglishTasks(parsedEn.filter((t: ScheduledTask) => !String(t.id).startsWith("init-")));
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

      // أيام متتالية حقيقية: تُحسب من تاريخ آخر تصحيح (تنقطع إذا مرّ يوم بلا كتابة)
      const savedStreak = JSON.parse(localStorage.getItem("bayan_streak_v2") || "null") as { count: number; last: string } | null;
      if (savedStreak && (savedStreak.last === todayKey() || savedStreak.last === yesterdayKey())) {
        setStreakDays(savedStreak.count);
      }
      // keys pasted by older versions are never used again
      localStorage.removeItem("bayan_gemini_api_key");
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
    try {
      const saved = JSON.parse(localStorage.getItem("bayan_streak_v2") || "null") as { count: number; last: string } | null;
      const today = todayKey();
      let count = 1;
      if (saved?.last === today) count = saved.count;
      else if (saved?.last === yesterdayKey()) count = saved.count + 1;
      localStorage.setItem("bayan_streak_v2", JSON.stringify({ count, last: today }));
      setStreakDays(count);
    } catch {
      setStreakDays((s) => Math.max(s, 1));
    }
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

  const currentTasks = isEnglish ? englishTasks : tasks;
  const pendingToday = currentTasks.filter(
    (t) =>
      t.status !== "completed" &&
      t.scheduledDate <= new Date().toISOString().split("T")[0]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <AlthrowBar />
      {/* تذكير بالمهمة المستحقة من خطة الطالب */}
      {pendingToday.length > 0 && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-950 px-4 py-2 text-xs font-bold flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-amber-600" />
            موضوع مستحق اليوم: «{pendingToday[0].topicTitle}» ({pendingToday[0].scheduledTime})
          </span>
          <button
            type="button"
            onClick={() => handleStartTaskInEditor(pendingToday[0])}
            className="px-3 py-1 rounded-full bg-amber-500 text-white hover:bg-amber-600 font-extrabold text-[11px] transition"
          >
            ابدأ الآن مع مؤقت ٣٠ دقيقة
          </button>
        </div>
      )}

      {/* رأس بَيَان: الاسم والمادة، والتبويبات في شريط لاصق خفيف تحته */}
      <header className={`text-white bg-gradient-to-l ${isEnglish ? "from-slate-900 via-indigo-950 to-slate-900" : "from-slate-900 via-emerald-950 to-slate-900"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl grid place-items-center shadow-lg ring-1 ring-white/20 bg-gradient-to-br ${isEnglish ? "from-indigo-300 to-indigo-500" : "from-emerald-300 to-teal-500"}`}>
              <Feather className="w-6 h-6 text-slate-950" />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight">
                بَيَان <span className="font-bold text-white/60 text-base">| {isEnglish ? "English Writing" : "التعبير الكتابي"}</span>
              </h1>
              <p className="text-xs text-white/70 mt-0.5">
                {isEnglish
                  ? "اكتب بالإنجليزية وخذ تصحيحاً بمعايير وزارة التربية الأردنية (High Note • Action Pack)"
                  : "اكتب أو أملِ بصوتك، وخذ تصحيحاً بمعايير وزارة التربية الأردنية للتوجيهي والحادي عشر"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-2xl bg-white/10 p-1 ring-1 ring-white/15" role="tablist" aria-label="المادة">
              <button
                type="button"
                role="tab"
                aria-selected={!isEnglish}
                onClick={() => setSubject("arabic")}
                className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition ${!isEnglish ? "bg-white text-emerald-900 shadow" : "text-white/80 hover:bg-white/10"}`}
              >
                العربية
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isEnglish}
                onClick={() => setSubject("english")}
                className={`px-4 py-1.5 rounded-xl text-xs font-extrabold transition ${isEnglish ? "bg-white text-indigo-900 shadow" : "text-white/80 hover:bg-white/10"}`}
              >
                English
              </button>
            </div>
            {streakDays > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab("scheduler")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400/15 ring-1 ring-amber-300/30 px-3 py-1.5 text-xs font-extrabold text-amber-200"
                title="أيام متتالية صحّحت فيها موضوعاً"
              >
                <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
                {streakDays === 1 ? "يوم كتابة" : `${streakDays} أيام متتالية`}
              </button>
            )}
          </div>
        </div>
      </header>

      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur" aria-label="أقسام بَيَان">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 flex gap-1 overflow-x-auto">
          {[
            { id: "grader" as const, label: isEnglish ? "Writing & grading" : "اكتب وصحّح", icon: Sparkles },
            { id: "coach" as const, label: isEnglish ? "Writing coach" : "المعلّم الذكي", icon: Bot },
            { id: "scheduler" as const, label: "خطتي", icon: CalendarCheck, badge: pendingToday.length },
            { id: "guides" as const, label: isEnglish ? "References & topics" : "المراجع والمواضيع", icon: BookOpen },
            { id: "daily_wheel" as const, label: isEnglish ? "Daily phrase" : "عبارة اليوم", icon: Compass },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`relative shrink-0 inline-flex items-center gap-2 px-3.5 py-3 text-sm font-bold transition ${
                  isActive ? (isEnglish ? "text-indigo-700" : "text-emerald-700") : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge ? <span className="rounded-full bg-amber-400 px-1.5 text-[10px] font-black text-slate-950">{tab.badge}</span> : null}
                {isActive && <span className={`absolute inset-x-2 -bottom-px h-0.5 rounded-full ${isEnglish ? "bg-indigo-600" : "bg-emerald-600"}`} />}
              </button>
            );
          })}
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === "grader" && (
          <div className="space-y-4">
            {/* شريط العبارة اليومية الذهبية + زر عجلة اختيار الموضوع العشوائي */}
            <DailyExpressionAndWheel
              subject={subject}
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

    </div>
  );
}
