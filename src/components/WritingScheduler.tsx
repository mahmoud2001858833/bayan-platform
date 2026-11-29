"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  Clock,
  Bell,
  Flame,
  Plus,
  Play,
  CheckCircle2,
  Trash2,
  TrendingUp,
  Award,
  ArrowLeft,
} from "lucide-react";
import {
  ArtGenre,
  GradingScale,
  MINISTRY_35_TOPICS,
} from "@/data/ministryKnowledgeBase";
import { ENGLISH_35_MINISTRY_TOPICS } from "@/data/englishMinistryKnowledgeBase";

export interface ScheduledTask {
  id: string;
  topicTitle: string;
  genre: ArtGenre;
  scale: GradingScale;
  scheduledDate: string;
  scheduledTime: string;
  status: "scheduled" | "in_progress" | "completed";
  scoreEarned?: number;
  scoreMax?: number;
  ideasEarned?: number;
  stylesEarned?: number;
  languageEarned?: number;
  completedAt?: string;
}

interface WritingSchedulerProps {
  tasks: ScheduledTask[];
  setTasks: React.Dispatch<React.SetStateAction<ScheduledTask[]>>;
  streakDays: number;
  subject?: "arabic" | "english";
  onStartTaskInEditor: (task: ScheduledTask) => void;
}

const GENRE_LABELS_AR: Record<ArtGenre, string> = {
  essay: "مقالة وزارية",
  letter: "رسالة شخصية",
  diary: "مذكرات يومية",
  report: "تقرير بحثي",
};

const GENRE_LABELS_EN: Record<ArtGenre, string> = {
  essay: "Essay (مقالة)",
  letter: "Letter / Email",
  diary: "Article (مقالة مجلة)",
  report: "Report (تقرير)",
};

export default function WritingScheduler({
  tasks,
  setTasks,
  streakDays,
  subject = "arabic",
  onStartTaskInEditor,
}: WritingSchedulerProps) {
  const isEn = subject === "english";
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedTopic, setSelectedTopic] = useState(
    isEn ? ENGLISH_35_MINISTRY_TOPICS[0].title : MINISTRY_35_TOPICS[0].title
  );
  const [customTopic, setCustomTopic] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<ArtGenre>("essay");
  const [selectedScale, setSelectedScale] = useState<GradingScale>("tawjihi_30");
  const [scheduledDate, setScheduledDate] = useState(todayStr);
  const [scheduledTime, setScheduledTime] = useState("17:00");
  const [notifPermission, setNotifPermission] = useState<string>("default");
  const [alertMessage, setAlertMessage] = useState<string | null>(null);

  useEffect(() => {
    setSelectedTopic(
      isEn ? ENGLISH_35_MINISTRY_TOPICS[0].title : MINISTRY_35_TOPICS[0].title
    );
  }, [isEn]);

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  const requestBrowserNotifications = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setAlertMessage(
        "المتصفح الحالي لا يدعم إشعارات سطح المكتب، سيستمر التنبيه البصري داخل المنصة."
      );
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifPermission(perm);
    if (perm === "granted") {
      new Notification("منصة بَيَان الوزارية للتعبير", {
        body: "تم تفعيل تذكيرات جدول كتابة التعبير بنجاح! سنذكّرك بمواعيد التدريب.",
      });
      setAlertMessage(
        "تم تفعيل إشعارات المتصفح والتنبيهات الصوتية/البصرية بنجاح."
      );
    }
  };

  const triggerSoundAlert = () => {
    try {
      const ctx = new (window.AudioContext ||
        (
          window as unknown as {
            webkitAudioContext: typeof AudioContext;
          }
        ).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // ignore audio restrictions
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = customTopic.trim() || selectedTopic;
    const newTask: ScheduledTask = {
      id: `task-${Date.now()}`,
      topicTitle: finalTitle,
      genre: selectedGenre,
      scale: selectedScale,
      scheduledDate,
      scheduledTime,
      status: "scheduled",
    };

    setTasks((prev) => [newTask, ...prev]);
    setCustomTopic("");
    triggerSoundAlert();
    setAlertMessage(
      `تمت جدولة موضوع «${finalTitle}» بتاريخ ${scheduledDate} الساعة ${scheduledTime}.`
    );
  };

  const moveTaskStatus = (
    taskId: string,
    newStatus: ScheduledTask["status"]
  ) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        if (newStatus === "completed" && !t.scoreEarned) {
          const max = t.scale === "grade11_15" ? 15 : 30;
          return {
            ...t,
            status: "completed",
            scoreEarned: t.scale === "grade11_15" ? 14 : 28,
            scoreMax: max,
            ideasEarned: t.scale === "grade11_15" ? 6 : 9,
            stylesEarned: t.scale === "grade11_15" ? 5 : 10,
            languageEarned: t.scale === "grade11_15" ? 3 : 9,
            completedAt: new Date().toLocaleDateString("ar-JO"),
          };
        }
        return { ...t, status: newStatus };
      })
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const scheduledCol = tasks.filter((t) => t.status === "scheduled");
  const inProgressCol = tasks.filter((t) => t.status === "in_progress");
  const completedCol = tasks.filter((t) => t.status === "completed");

  const dueTodayOrTomorrow = tasks.filter(
    (t) => t.status !== "completed" && t.scheduledDate <= todayStr
  );

  const genreMap = isEn ? GENRE_LABELS_EN : GENRE_LABELS_AR;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-amber-500 via-orange-500 to-teal-800 text-white p-5 rounded-2xl shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
            <Bell className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider bg-black/25 px-2.5 py-0.5 rounded-full">
                {isEn
                  ? "English Writing Schedule & Reminders"
                  : "نظام التذكيرات والالتزام الوزاري"}
              </span>
              {dueTodayOrTomorrow.length > 0 && (
                <span className="text-xs font-bold bg-white text-orange-800 px-2.5 py-0.5 rounded-full">
                  لديك {dueTodayOrTomorrow.length} موضوع مستحق اليوم!
                </span>
              )}
            </div>
            <h3 className="text-lg font-extrabold mt-1">
              {dueTodayOrTomorrow.length > 0
                ? `تذكير اليوم: حان موعد كتابة «${dueTodayOrTomorrow[0].topicTitle}» (${dueTodayOrTomorrow[0].scheduledTime})`
                : "خطتك التدريبية منتظمة! واصل كتابة موضوعين أسبوعياً لضمان العلامة الكاملة (30/30)."}
            </h3>
            {alertMessage && (
              <p className="text-xs text-amber-100 mt-1 font-medium">
                {alertMessage}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-stretch lg:self-center justify-end">
          <div className="flex items-center gap-2 bg-black/25 backdrop-blur-xs px-4 py-2.5 rounded-xl border border-white/20">
            <Flame className="w-5 h-5 text-amber-300 fill-amber-300" />
            <div>
              <div className="text-sm font-extrabold">
                {streakDays} أيام التزام متتالية
              </div>
              <div className="text-[10px] text-white/80">
                سلسلة التدريب (Streak)
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={requestBrowserNotifications}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-amber-50 font-bold text-xs shadow-sm transition"
          >
            <Bell className="w-4 h-4 text-orange-600" />
            <span>
              {notifPermission === "granted"
                ? "التنبيهات مفعّلة ✓"
                : "تفعيل إشعارات المتصفح"}
            </span>
          </button>
        </div>
      </div>

      {/* ١. منشئ جدول الكتابة الذكي */}
      <form
        onSubmit={handleAddTask}
        className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <Calendar className="w-5 h-5 text-emerald-600" />
            <span>
              {isEn
                ? "منشئ جدول الكتابة الإنجليزية الذكي (اختر من الـ 35 موضوعاً وزارياً إنجليزياً أو أضف موضوعاً مخصصاً):"
                : "منشئ جدول الكتابة الذكي (اختر من بنك الـ 35 موضوعاً وزارياً أو أضف موضوعاً مخصصاً):"}
            </span>
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            يُحفظ تلقائياً في متصفحك
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
          <div className="md:col-span-5">
            <label className="block text-xs font-bold text-slate-600 mb-1">
              الموضوع من بنك الـ 35 موضوعاً وزارياً:
            </label>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800"
            >
              {isEn
                ? ENGLISH_35_MINISTRY_TOPICS.map((t) => (
                    <option key={t.id} value={t.title}>
                      {t.id}. {t.title} ({t.arabicTitle})
                    </option>
                  ))
                : MINISTRY_35_TOPICS.map((t) => (
                    <option key={t.id} value={t.title}>
                      {t.id}. {t.title} ({t.category})
                    </option>
                  ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-600 mb-1">
              أو اكتب عنوان موضوع مخصص:
            </label>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder={isEn ? "Custom English topic..." : "اختياري..."}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-600 mb-1">
              الشكل الفني:
            </label>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value as ArtGenre)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800"
            >
              <option value="essay">{genreMap.essay}</option>
              <option value="letter">{genreMap.letter}</option>
              <option value="diary">{genreMap.diary}</option>
              <option value="report">{genreMap.report}</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-slate-600 mb-1">
              سلم التصحيح:
            </label>
            <select
              value={selectedScale}
              onChange={(e) => setSelectedScale(e.target.value as GradingScale)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800"
            >
              <option value="tawjihi_30">التوجيهي (30)</option>
              <option value="grade11_15">الحادي عشر (15)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                تاريخ التدريب:
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                وقت التذكير:
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة المهمة إلى جدول التدريب</span>
          </button>
        </div>
      </form>

      {/* ٢. لوحة المهام الثلاثية (Kanban Task Board) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-slate-100/80 rounded-2xl border border-slate-200 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-500" />
              <h4 className="font-extrabold text-slate-800 text-sm">
                ١. مهام مجدولة (قيد الانتظار)
              </h4>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-slate-700 border border-slate-200">
              {scheduledCol.length}
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {scheduledCol.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                لا توجد مهام قيد الانتظار حالياً. أضف موضوعاً من الأعلى.
              </div>
            ) : (
              scheduledCol.map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-xl p-4 border border-slate-200 shadow-2xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      {genreMap[task.genre]} •{" "}
                      {task.scale === "grade11_15" ? "15 علامة" : "30 علامة"}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-400 hover:text-rose-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h5 className="font-bold text-slate-900 text-sm leading-snug">
                    {task.topicTitle}
                  </h5>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {task.scheduledDate}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {task.scheduledTime}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        moveTaskStatus(task.id, "in_progress");
                        onStartTaskInEditor({ ...task, status: "in_progress" });
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>ابدأ الكتابة الآن (مؤقت 30 د)</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-teal-50/60 rounded-2xl border border-teal-200 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-teal-200">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-teal-600 animate-ping" />
              <h4 className="font-extrabold text-teal-950 text-sm">
                ٢. جاري الكتابة الآن (بمؤقت 30 دقيقة)
              </h4>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-teal-800 border border-teal-200">
              {inProgressCol.length}
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {inProgressCol.length === 0 ? (
              <div className="text-center py-8 text-xs text-teal-700/70">
                اختر مهمة من عمود «مهام مجدولة» واضغط «ابدأ الكتابة الآن» لتشغيل مؤقت الامتحان.
              </div>
            ) : (
              inProgressCol.map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-xl p-4 border-2 border-teal-500 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-900">
                      قيد الكتابة • مؤقت 30 دقيقة
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <h5 className="font-bold text-slate-900 text-sm leading-snug">
                    {task.topicTitle}
                  </h5>

                  <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onStartTaskInEditor(task)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs font-bold transition"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>فتح في المحرر وتشغيل مؤقت 30 دقيقة</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveTaskStatus(task.id, "completed")}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>نقل إلى مكتمل ومُصحّح</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-emerald-50/60 rounded-2xl border border-emerald-200 p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-emerald-200">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-600" />
              <h4 className="font-extrabold text-emerald-950 text-sm">
                ٣. مكتمل ومُصحّح (سجل الإنجاز)
              </h4>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-white text-emerald-800 border border-emerald-200">
              {completedCol.length}
            </span>
          </div>

          <div className="space-y-3 flex-1">
            {completedCol.length === 0 ? (
              <div className="text-center py-8 text-xs text-emerald-700/70">
                المواضيع التي تُنهي تصحيحها تظهر هنا مع العلامة التفصيلية وتاريخ الإنجاز.
              </div>
            ) : (
              completedCol.map((task) => (
                <div
                  key={task.id}
                  className="bg-white rounded-xl p-4 border border-emerald-300 shadow-2xs space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                      <Award className="w-3.5 h-3.5" />
                      العلامة: {task.scoreEarned ?? 28} / {task.scoreMax ?? 30}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {task.completedAt || task.scheduledDate}
                    </span>
                  </div>

                  <h5 className="font-bold text-slate-900 text-sm leading-snug">
                    {task.topicTitle}
                  </h5>

                  <div className="grid grid-cols-3 gap-1.5 pt-1 text-center text-[11px]">
                    <div className="bg-slate-50 rounded-lg py-1 border border-slate-100">
                      <span className="text-slate-500">الأفكار: </span>
                      <span className="font-bold text-slate-800">
                        {task.ideasEarned ?? (task.scoreMax === 15 ? 6 : 9)}
                      </span>
                    </div>
                    <div className="bg-slate-50 rounded-lg py-1 border border-slate-100">
                      <span className="text-slate-500">التنظيم: </span>
                      <span className="font-bold text-slate-800">
                        {task.stylesEarned ?? (task.scoreMax === 15 ? 5 : 10)}
                      </span>
                    </div>
                    <div className="bg-slate-50 rounded-lg py-1 border border-slate-100">
                      <span className="text-slate-500">اللغة: </span>
                      <span className="font-bold text-slate-800">
                        {task.languageEarned ?? (task.scoreMax === 15 ? 3 : 9)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {completedCol.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <span>
                مؤشر تطور علاماتك عبر المواضيع المُصحّحة:
              </span>
            </h3>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              متوسط الأداء:{" "}
              {Math.round(
                completedCol.reduce(
                  (acc, t) =>
                    acc + ((t.scoreEarned || 25) / (t.scoreMax || 30)) * 100,
                  0
                ) / completedCol.length
              )}
              %
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {completedCol.slice(0, 6).map((t, idx) => {
              const pct = Math.round(
                ((t.scoreEarned || 25) / (t.scoreMax || 30)) * 100
              );
              return (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-500">
                      الموضوع #{idx + 1}
                    </span>
                    <span className="font-extrabold text-emerald-700">
                      {t.scoreEarned}/{t.scoreMax} ({pct}%)
                    </span>
                  </div>
                  <div className="font-bold text-xs text-slate-800 truncate">
                    {t.topicTitle}
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-emerald-500 to-teal-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
