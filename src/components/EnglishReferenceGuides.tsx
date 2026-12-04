"use client";

import React, { useState } from "react";
import {
  Search,
  Copy,
  Check,
  Scale,
  Feather,
  Compass,
  Sparkles,
  BookOpen,
  ListChecks,
  AlertTriangle,
  ArrowUpRight,
  Loader2,
  Bot,
  Trophy,
  RotateCcw,
} from "lucide-react";
import {
  ENGLISH_35_MINISTRY_TOPICS,
  ENGLISH_FOUR_PARAGRAPH_STRUCTURE,
  ENGLISH_GOLDEN_LINKERS,
  ENGLISH_GRADE_11_RUBRIC_15,
  ENGLISH_GRAMMAR_AND_MECHANICS,
  ENGLISH_INTERACTIVE_QUIZ_BANK,
  ENGLISH_MINISTRY_PENALTIES,
  ENGLISH_PHRASE_UPGRADES,
  ENGLISH_SPERS_STRATEGY,
  ENGLISH_TAWJIHI_RUBRIC_30,
} from "@/data/englishMinistryKnowledgeBase";
import { authFetch } from "@/lib/supabase";

interface EnglishReferenceGuidesProps {
  onSelectTopicForPractice: (topicTitle: string) => void;
}

export default function EnglishReferenceGuides({
  onSelectTopicForPractice,
}: EnglishReferenceGuidesProps) {
  const [activeGuideTab, setActiveGuideTab] = useState<
    | "rubrics"
    | "linkers"
    | "spers"
    | "phrases"
    | "grammar"
    | "topics35"
    | "quiz_lab"
  >("quiz_lab");
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("الكل");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [interactiveTopic, setInteractiveTopic] = useState(
    "Artificial Intelligence"
  );
  const [aiGeneratedMap, setAiGeneratedMap] = useState<string | null>(null);
  const [isGeneratingAiMap, setIsGeneratingAiMap] = useState(false);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const generateLiveAiMapForTopic = async () => {
    if (!interactiveTopic.trim() || isGeneratingAiMap) return;
    setIsGeneratingAiMap(true);
    try {
      const res = await authFetch("/api/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_firas_map",
          topicTitle: interactiveTopic,
          subject: "english",
        }),
      });
      const data = await res.json();
      if (res.ok && data.result) {
        setAiGeneratedMap(data.result);
      }
    } catch {
      // ignore
    } finally {
      setIsGeneratingAiMap(false);
    }
  };

  const guideTabs = [
    {
      id: "quiz_lab" as const,
      label: "🎯 مختبر التحدي التفاعلي (C1 Writing Quiz)",
      icon: Trophy,
    },
    {
      id: "rubrics" as const,
      label: "١. معايير التصحيح والعقوبات (15 & 30)",
      icon: Scale,
    },
    {
      id: "linkers" as const,
      label: "٢. أدوات الربط الذهبية (Cohesive Linkers)",
      icon: Feather,
    },
    {
      id: "spers" as const,
      label: "٣. استراتيجية «SPERS + PEEL»",
      icon: Compass,
    },
    {
      id: "phrases" as const,
      label: "٤. هيكل المقالة وترفيع العبارات (C1)",
      icon: Sparkles,
    },
    {
      id: "grammar" as const,
      label: "٥. قواعد Grammar والترقيم والـ Spelling",
      icon: BookOpen,
    },
    {
      id: "topics35" as const,
      label: "٦. بنك الـ 35 موضوعاً إنجليزياً",
      icon: ListChecks,
    },
  ];

  const filteredTopics = ENGLISH_35_MINISTRY_TOPICS.filter((t) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.arabicTitle.includes(q) ||
      t.keyVocabulary.some((v) => v.toLowerCase().includes(q));
    const matchesCat =
      categoryFilter === "الكل" || t.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              الجداول المرجعية الوزارية للتعبير الإنجليزي (Jordanian Ministry English Writing Guides)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              دليلك المتكامل لمناهج High Note (الحادي عشر) وAction Pack (التوجيهي) لحصد العلامة الكاملة في الـ Free Writing
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالعربية أو الإنجليزية..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pr-9 pl-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
          {guideTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeGuideTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveGuideTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  active
                    ? "bg-blue-700 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ١. معايير التصحيح والعقوبات */}
      {activeGuideTab === "rubrics" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              أولاً: جدول معايير تصحيح التعبير الإنجليزي الرسمي (الصف الحادي عشر High Note — 15 Marks)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-blue-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">المعيار الرئيس</th>
                    <th className="p-3.5">الوزن الكلي</th>
                    <th className="p-3.5">مؤشرات تصحيح المقالة (Essay)</th>
                    <th className="p-3.5">مؤشرات تصحيح الرسالة والتقرير (Letter & Report)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {ENGLISH_GRADE_11_RUBRIC_15.map((row) => (
                    <tr key={row.id} className="align-top hover:bg-slate-50">
                      <td className="p-3.5 font-extrabold text-blue-900">
                        {row.mainCategory}
                      </td>
                      <td className="p-3.5">
                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800 font-extrabold text-xs">
                          {row.totalWeight} Marks
                        </span>
                      </td>
                      <td className="p-3.5 space-y-1.5 text-xs text-slate-700">
                        {row.essayIndicators.map((ind, i) => (
                          <div key={i}>• {ind.label}</div>
                        ))}
                      </td>
                      <td className="p-3.5 space-y-1.5 text-xs text-slate-700">
                        {row.letterIndicators?.map((ind, i) => (
                          <div key={i}>• {ind.label}</div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-rose-50 rounded-2xl border border-rose-200 p-5 space-y-3">
            <h4 className="font-extrabold text-rose-950 text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>العقوبات الوزارية الحاسمة في امتحان اللغة الإنجليزية:</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ENGLISH_MINISTRY_PENALTIES.map((p) => (
                <div
                  key={p.id}
                  className="bg-white p-4 rounded-xl border border-rose-200 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-rose-900 text-sm">
                      {p.rule}
                    </span>
                    <div className="flex gap-1.5 text-[11px] font-bold">
                      <span className="bg-rose-100 text-rose-800 px-2 py-0.5 rounded">
                        سلم 15: {p.penalty15}
                      </span>
                      <span className="bg-rose-600 text-white px-2 py-0.5 rounded">
                        سلم 30: {p.penalty30}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              ثانياً: توزيع علامات التوجيهي للغة الإنجليزية (Tawjihi Free Writing — 30 Marks)
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ENGLISH_TAWJIHI_RUBRIC_30.essay.map((sec) => (
                <div
                  key={sec.code}
                  className="border border-slate-200 rounded-xl p-4 space-y-2 bg-slate-50/50"
                >
                  <div className="font-extrabold text-indigo-900 text-sm border-b border-slate-200 pb-2">
                    {sec.title}
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5">
                    {sec.details.map((d, i) => (
                      <li key={i}>• {d}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ٢. أدوات الربط الذهبية (Cohesive Linkers) */}
      {activeGuideTab === "linkers" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h4 className="font-extrabold text-slate-900 text-base">
            جدول أدوات الربط الوزارية الذهبية والجمل الجاهزة (Cohesive Devices & Golden Phrases)
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-right text-sm">
              <thead className="bg-indigo-950 text-white font-bold">
                <tr>
                  <th className="p-3.5">الفئة والغرض الوزاري</th>
                  <th className="p-3.5">أدوات الربط المعتمدة (Linkers)</th>
                  <th className="p-3.5">جمل أكاديمية جاهزة للإدراج والنسخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {ENGLISH_GOLDEN_LINKERS.map((group) => (
                  <tr key={group.category} className="align-top">
                    <td className="p-3.5">
                      <div className="font-extrabold text-slate-900 text-sm">
                        {group.arabicTitle}
                      </div>
                      <div className="text-xs text-blue-700 font-mono mt-0.5">
                        {group.category}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {group.purpose}
                      </p>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1.5" dir="ltr">
                        {group.connectors.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleCopy(c, `lnk-${c}`)}
                            className="px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold transition"
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="p-3.5 space-y-2">
                      {group.readySentences.map((s, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1"
                        >
                          <div
                            dir="ltr"
                            className="flex items-center justify-between gap-2 text-left font-semibold text-xs text-slate-900"
                          >
                            <span>{s.en}</span>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(s.en, `sent-${group.category}-${idx}`)
                              }
                              className="text-blue-700 shrink-0"
                            >
                              {copiedId === `sent-${group.category}-${idx}` ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                          <div className="text-[11px] text-slate-500">{s.ar}</div>
                        </div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ٣. استراتيجية SPERS + PEEL لتوليد الأفكار */}
      {activeGuideTab === "spers" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">
                جدول استراتيجية «SPERS + PEEL» لتوليد 10 جمل إنجليزية أكاديمية في العرض فوراً
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                المرادف الإنجليزي لاستراتيجية «فراس مجدي درس إعلام» — اكتب أي موضوع بالإنجليزية لتخصيص الجمل أو توليدها بالذكاء الاصطناعي:
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={interactiveTopic}
                onChange={(e) => setInteractiveTopic(e.target.value)}
                placeholder="Enter English topic..."
                className="rounded-xl border border-blue-300 bg-blue-50/50 px-3 py-2 text-xs font-bold text-blue-950"
              />
              <button
                type="button"
                disabled={isGeneratingAiMap}
                onClick={generateLiveAiMapForTopic}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition disabled:opacity-50"
              >
                {isGeneratingAiMap ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Bot className="w-3.5 h-3.5" />
                )}
                <span>توليد خارطة ومفردات C1 بالذكاء الاصطناعي (AI)</span>
              </button>
            </div>
          </div>

          {aiGeneratedMap && (
            <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-300 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-950 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  خارطة إنجليزية مخصصة مولّدة بواسطة Gemini 2.5 Flash لموضوع: «
                  {interactiveTopic}»
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(aiGeneratedMap, "ai-en-map")}
                  className="inline-flex items-center gap-1 text-xs font-bold bg-white px-3 py-1 rounded-lg border border-blue-200 text-blue-800"
                >
                  {copiedId === "ai-en-map" ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>تم النسخ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>نسخ الخارطة</span>
                    </>
                  )}
                </button>
              </div>
              <div className="whitespace-pre-wrap text-sm text-slate-800 leading-relaxed bg-white p-4 rounded-xl border border-blue-200">
                {aiGeneratedMap}
              </div>
            </div>
          )}

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-right text-sm">
              <thead className="bg-blue-900 text-white font-bold">
                <tr>
                  <th className="p-3.5">المحور (SPERS Axis)</th>
                  <th className="p-3.5">الشرح بالعربية</th>
                  <th className="p-3.5">قالب جاهز للمواضيع الإيجابية (Positive)</th>
                  <th className="p-3.5">قالب جاهز للمواضيع السلبية (Negative)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {ENGLISH_SPERS_STRATEGY.map((axis) => {
                  const posText = axis.positiveTemplate.replace(
                    /\{topic\}/g,
                    interactiveTopic || "this phenomenon"
                  );
                  const negText = axis.negativeTemplate.replace(
                    /\{topic\}/g,
                    interactiveTopic || "this issue"
                  );
                  return (
                    <tr key={axis.code} className="align-top hover:bg-slate-50">
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-700 text-white font-extrabold text-xs block w-fit">
                          {axis.code}
                        </span>
                        <div className="font-bold text-slate-800 text-xs mt-1">
                          {axis.arabicTitle}
                        </div>
                      </td>
                      <td className="p-3.5 text-xs text-slate-600">
                        {axis.explanation}
                      </td>
                      <td className="p-3.5 text-xs" dir="ltr">
                        <div className="bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200 flex items-start justify-between gap-2 text-left">
                          <span className="font-medium text-slate-900">
                            {posText}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(posText, `sp-pos-${axis.code}`)
                            }
                            className="text-emerald-700 shrink-0"
                          >
                            {copiedId === `sp-pos-${axis.code}` ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5 text-xs" dir="ltr">
                        <div className="bg-rose-50/50 p-2.5 rounded-lg border border-rose-200 flex items-start justify-between gap-2 text-left">
                          <span className="font-medium text-slate-900">
                            {negText}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(negText, `sp-neg-${axis.code}`)
                            }
                            className="text-rose-700 shrink-0"
                          >
                            {copiedId === `sp-neg-${axis.code}` ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ٤. هيكل الـ 4 فقرات وترفيع العبارات البسيطة إلى C1 */}
      {activeGuideTab === "phrases" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              أولاً: جدول الهيكل الرباعي للمقالة الإنجليزية (4-Paragraph Essay Structure)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">الفقرة والحجم</th>
                    <th className="p-3.5">المكونات الثلاثة داخل الفقرة</th>
                    <th className="p-3.5">قوالب إنجليزية مرنة قابلة للنسخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {ENGLISH_FOUR_PARAGRAPH_STRUCTURE.map((p) => (
                    <tr key={p.id} className="align-top">
                      <td className="p-3.5 font-extrabold text-blue-900 text-xs">
                        {p.paragraphTitle}
                      </td>
                      <td className="p-3.5 space-y-1 text-xs text-slate-700">
                        {p.threeComponents.map((c, i) => (
                          <div key={i}>{c}</div>
                        ))}
                      </td>
                      <td className="p-3.5 space-y-2" dir="ltr">
                        {p.flexibleTemplates.map((tpl, i) => (
                          <div
                            key={i}
                            className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-2 text-xs text-left"
                          >
                            <span>{tpl}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(tpl, `en-str-${p.id}-${i}`)}
                              className="text-blue-700 shrink-0"
                            >
                              {copiedId === `en-str-${p.id}-${i}` ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              ثانياً: جدول ترفيع العبارات الإنجليزية البسيطة (A2) إلى تراكيب أكاديمية وزارية (B2/C1)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-indigo-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">العبارة البسيطة المستهلكة (Basic A2)</th>
                    <th className="p-3.5">البديل الأكاديمي للعلامة الكاملة (B2/C1 Upgrade)</th>
                    <th className="p-3.5">المعنى بالعربية</th>
                    <th className="p-3.5">الميزة القواعدية/البلاغية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {ENGLISH_PHRASE_UPGRADES.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td
                        dir="ltr"
                        className="p-3.5 text-rose-700 line-through text-xs font-semibold text-left"
                      >
                        {item.basicPhrase}
                      </td>
                      <td
                        dir="ltr"
                        className="p-3.5 font-bold text-emerald-900 text-xs text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span>{item.advancedC1Upgrade}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(item.advancedC1Upgrade, `en-up-${idx}`)
                            }
                            className="text-emerald-700 shrink-0"
                          >
                            {copiedId === `en-up-${idx}` ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5 text-xs text-slate-600">
                        {item.arabicMeaning}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                          {item.grammarFeature}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ٥. قواعد Grammar والترقيم والـ Capitalization */}
      {activeGuideTab === "grammar" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h4 className="font-extrabold text-slate-900 text-base">
            جدول قواعد الـ Grammar والـ Capitalization وعلامات الترقيم في التصحيح الوزاري
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-right text-sm">
              <thead className="bg-blue-900 text-white font-bold">
                <tr>
                  <th className="p-3.5">القاعدة والرمز</th>
                  <th className="p-3.5">القاعدة الوظيفية في التصحيح الوزاري</th>
                  <th className="p-3.5">مثال تطبيقي يضمن علامة المعيار</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {ENGLISH_GRAMMAR_AND_MECHANICS.map((rule, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3.5">
                      <div className="font-extrabold text-slate-900 text-sm">
                        {rule.element}
                      </div>
                      <span
                        dir="ltr"
                        className="inline-block mt-1 px-2.5 py-0.5 rounded bg-blue-100 text-blue-900 font-mono font-bold text-xs"
                      >
                        {rule.symbol}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-slate-700 leading-relaxed">
                      {rule.ministryRule}
                    </td>
                    <td
                      dir="ltr"
                      className="p-3.5 font-semibold text-xs text-slate-900 bg-slate-50 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span>{rule.example}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(rule.example, `en-gr-${idx}`)}
                          className="text-blue-700 shrink-0"
                        >
                          {copiedId === `en-gr-${idx}` ? (
                            <Check className="w-4 h-4" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ٦. بنك الـ 35 موضوعاً وزارياً للغة الإنجليزية */}
      {activeGuideTab === "topics35" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">
                بنك الـ 35 موضوعاً وزارياً للغة الإنجليزية (High Note 11 & Tawjihi Action Pack)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                اضغط على «تدرّب الآن» لفتح الموضوع في المحرر الإنجليزي الذكي مع المفردات الذهبية المقترحة
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "الكل",
                "Technology & AI",
                "Education & Career",
                "Environment & Health",
                "Society & Culture",
                "Jordan & Tourism",
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    categoryFilter === cat
                      ? "bg-blue-700 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-right text-sm">
              <thead className="bg-slate-900 text-white font-bold">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">عنوان الموضوع الوزاري (English & Arabic)</th>
                  <th className="p-3">الفئة والشكل الفني</th>
                  <th className="p-3">المفردات الذهبية (Key Vocabulary)</th>
                  <th className="p-3">إجراء التدريب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredTopics.map((topic) => (
                  <tr key={topic.id} className="hover:bg-slate-50">
                    <td className="p-3 font-extrabold text-slate-500 text-xs">
                      {topic.id}
                    </td>
                    <td className="p-3">
                      <div
                        dir="ltr"
                        className="font-bold text-slate-900 text-sm text-right"
                      >
                        {topic.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {topic.arabicTitle}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
                        {topic.category}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1" dir="ltr">
                        {topic.keyVocabulary.map((kw) => (
                          <span
                            key={kw}
                            className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-mono"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => onSelectTopicForPractice(topic.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>تدرّب الآن</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ٧. مختبر التحدي التفاعلي السريع (Interactive C1 Writing Quiz Lab) */}
      {activeGuideTab === "quiz_lab" && (
        <div className="space-y-5">
          <div className="bg-gradient-to-l from-indigo-950 via-blue-950 to-slate-900 text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-extrabold">
                <Trophy className="w-4 h-4" />
                <span>تحدي التوجيهي والحادي عشر التفاعلي — 10 أسئلة حاسمة</span>
              </div>
              <h4 className="font-black text-lg">
                اختبر مهارتك في أدوات الربط والـ Grammar وترفيع المفردات إلى C1
              </h4>
              <p className="text-xs text-slate-300">
                اختر الإجابة الصحيحة لكل جملة لترى التعليل الوزاري الفوري وتتفادى أشهر أخطاء الطلاب في الامتحان!
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white/10 border border-white/20 px-4 py-2.5 rounded-xl text-center">
                <div className="text-2xl font-black text-amber-300">
                  {
                    ENGLISH_INTERACTIVE_QUIZ_BANK.filter(
                      (q) => quizAnswers[q.id] === q.correctIndex
                    ).length
                  }{" "}
                  / {ENGLISH_INTERACTIVE_QUIZ_BANK.length}
                </div>
                <div className="text-[11px] text-slate-300">نتيجتك الحالية</div>
              </div>
              {Object.keys(quizAnswers).length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuizAnswers({})}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>إعادة التحدي</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENGLISH_INTERACTIVE_QUIZ_BANK.map((q) => {
              const selected = quizAnswers[q.id];
              const answered = selected !== undefined;
              const isCorrect = selected === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-extrabold">
                        {q.category}
                      </span>
                      <span className="text-xs font-bold text-slate-400">
                        سؤال #{q.id}
                      </span>
                    </div>

                    <div className="font-bold text-sm text-slate-900">
                      {q.questionAr}
                    </div>

                    <div
                      dir="ltr"
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 font-semibold text-xs text-slate-800 text-left leading-relaxed"
                    >
                      {q.sentencePrompt}
                    </div>

                    <div className="grid grid-cols-1 gap-2 pt-1" dir="ltr">
                      {q.options.map((opt, idx) => {
                        let btnStyle =
                          "bg-white border-slate-200 hover:border-indigo-400 text-slate-800";
                        if (answered) {
                          if (idx === q.correctIndex) {
                            btnStyle =
                              "bg-emerald-50 border-emerald-500 text-emerald-950 ring-1 ring-emerald-500";
                          } else if (idx === selected) {
                            btnStyle =
                              "bg-rose-50 border-rose-400 text-rose-900";
                          } else {
                            btnStyle =
                              "bg-slate-50 border-slate-200 text-slate-400";
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [q.id]: idx,
                              }))
                            }
                            className={`p-2.5 rounded-xl border text-left text-xs font-bold transition flex items-center justify-between ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {answered && idx === q.correctIndex && (
                              <span className="text-emerald-700 text-[11px]">
                                ✓ Correct
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {answered && (
                    <div
                      className={`p-3 rounded-xl text-xs leading-relaxed border ${
                        isCorrect
                          ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                          : "bg-amber-50 border-amber-200 text-amber-950"
                      }`}
                    >
                      <span className="font-extrabold block mb-0.5">
                        {isCorrect ? "🎉 إجابة متميزة!" : "💡 انتبه للقاعدة الوزارية:"}
                      </span>
                      {q.explanationAr}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
