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
} from "lucide-react";
import {
  ARTISTIC_IMAGERY_FORMULAS,
  ESSAY_FOUR_PARAGRAPH_STRUCTURE,
  FIRAS_MAJDI_STRATEGY,
  GRADE_11_RUBRIC_15,
  MINISTRY_35_TOPICS,
  MINISTRY_PENALTIES,
  PHRASE_UPGRADES_TABLE,
  PUNCTUATION_AND_SPELLING_RULES,
  TAWJIHI_RUBRIC_30,
} from "@/data/ministryKnowledgeBase";
import { authFetch } from "@/lib/supabase";

interface ReferenceGuidesProps {
  onSelectTopicForPractice: (topicTitle: string) => void;
}

export default function ReferenceGuides({
  onSelectTopicForPractice,
}: ReferenceGuidesProps) {
  const [activeGuideTab, setActiveGuideTab] = useState<
    "rubrics" | "imagery" | "firas" | "phrases" | "spelling" | "topics35"
  >("rubrics");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("الكل");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [interactiveTopic, setInteractiveTopic] = useState("التعليم المهني");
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
      id: "rubrics" as const,
      label: "١. معايير التصحيح والعقوبات",
      icon: Scale,
    },
    {
      id: "imagery" as const,
      label: "٢. معادلة الصور الفنية الفورية",
      icon: Feather,
    },
    {
      id: "firas" as const,
      label: "٣. استراتيجية «فراس مجدي»",
      icon: Compass,
    },
    {
      id: "phrases" as const,
      label: "٤. هيكل 18 سطراً وترفيع العبارات",
      icon: Sparkles,
    },
    {
      id: "spelling" as const,
      label: "٥. الإملاء وعلامات الترقيم",
      icon: BookOpen,
    },
    {
      id: "topics35" as const,
      label: "٦. بنك الـ 35 موضوعاً وزارياً",
      icon: ListChecks,
    },
  ];

  const filteredTopics = MINISTRY_35_TOPICS.filter((t) => {
    const matchesSearch =
      !searchQuery.trim() ||
      t.title.includes(searchQuery.trim()) ||
      t.suggestedWitness.includes(searchQuery.trim());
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
              الجداول المرجعية الوزارية للنصائح والبدائل البلاغية ومعايير التصحيح
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              مرجعك الشامل المستخرج من وثائق وزارة التربية والتعليم الأردنية ودوسية المفيد وشروحات الأساتذة المعتمدين
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث في الجداول أو المواضيع أو الشواهد..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 pr-9 pl-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                    ? "bg-emerald-700 text-white shadow-sm"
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

      {/* ١. جدول معايير تصحيح الوزارة الرسمي */}
      {activeGuideTab === "rubrics" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              أولاً: جدول معايير تصحيح التعبير الرسمي (الصف الحادي عشر — 15 علامة)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-emerald-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">المعيار الرئيس</th>
                    <th className="p-3.5">الوزن الكلي</th>
                    <th className="p-3.5">مؤشرات تصحيح المقال (العلامة)</th>
                    <th className="p-3.5">مؤشرات تصحيح اليوميات (العلامة)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {GRADE_11_RUBRIC_15.map((row) => (
                    <tr key={row.id} className="align-top hover:bg-slate-50">
                      <td className="p-3.5 font-extrabold text-emerald-900">
                        {row.mainCategory}
                      </td>
                      <td className="p-3.5">
                        <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-xs">
                          {row.totalWeight} علامات
                        </span>
                      </td>
                      <td className="p-3.5 space-y-1.5 text-xs text-slate-700">
                        {row.essayIndicators.map((ind, i) => (
                          <div key={i} className="flex items-center justify-between gap-2">
                            <span>• {ind.label}</span>
                            <span className="font-bold text-emerald-700 shrink-0">
                              ({ind.points})
                            </span>
                          </div>
                        ))}
                      </td>
                      <td className="p-3.5 space-y-1.5 text-xs text-slate-700">
                        {row.diaryIndicators?.map((ind, i) => (
                          <div key={i} className="flex items-center justify-between gap-2">
                            <span>• {ind.label}</span>
                            <span className="font-bold text-teal-700 shrink-0">
                              ({ind.points})
                            </span>
                          </div>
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
              <span>القوانين والعقوبات الوزارية الحاسمة (تُطبق آلياً في التصحيح):</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {MINISTRY_PENALTIES.map((p) => (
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
              ثانياً: جدول معايير تصحيح المقالة والرسالة الشخصية (سلم التوجيهي — 30 علامة)
            </h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="font-extrabold text-teal-900 text-sm border-b border-slate-100 pb-2">
                  توزيع علامات المقالة الوزارية (30 علامة: ف 10 + ل 10 + س 10)
                </div>
                {TAWJIHI_RUBRIC_30.essay.map((sec) => (
                  <div key={sec.code} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{sec.title}</span>
                      <span className="bg-teal-100 text-teal-900 px-2 py-0.5 rounded">
                        {sec.weight} علامات
                      </span>
                    </div>
                    <ul className="text-xs text-slate-600 space-y-0.5 pr-3">
                      {sec.details.map((d, i) => (
                        <li key={i}>• {d}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="font-extrabold text-emerald-900 text-sm border-b border-slate-100 pb-2">
                  توزيع علامات الرسالة الشخصية (30 علامة: 5 أقسام × 6 علامات)
                </div>
                {TAWJIHI_RUBRIC_30.letter.map((sec, idx) => (
                  <div key={idx} className="bg-slate-50 p-2.5 rounded-lg space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-800">
                      <span>{sec.section}</span>
                      <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded">
                        {sec.weight} علامات
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600">{sec.template}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ٢. جدول معادلة صناعة الصور الفنية الفورية */}
      {activeGuideTab === "imagery" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              جدول معادلة صناعة الصور الفنية والتشبيهات الفورية (من دوسية المفيد 11)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-teal-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">طبيعة الموضوع</th>
                    <th className="p-3.5">كلمات التشبيه المفتاحية</th>
                    <th className="p-3.5">المعادلة التركيبية الجاهزة</th>
                    <th className="p-3.5">أمثلة تطبيقية جاهزة للنسخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {ARTISTIC_IMAGERY_FORMULAS.map((row) => (
                    <tr key={row.polarity} className="align-top">
                      <td className="p-3.5 font-bold text-slate-900 text-xs max-w-[200px]">
                        {row.polarityLabel}
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {row.keywords.map((kw) => (
                            <span
                              key={kw}
                              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                                row.polarity === "positive"
                                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                  : "bg-rose-50 text-rose-800 border border-rose-200"
                              }`}
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5 font-mono text-xs font-bold text-teal-800 bg-slate-50">
                        {row.formulaPattern}
                      </td>
                      <td className="p-3.5 space-y-2">
                        {row.readyExamples.map((ex, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100 text-xs"
                          >
                            <span className="font-serif text-slate-800">{ex}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(ex, `img-${row.polarity}-${i}`)}
                              className="text-emerald-700 hover:text-emerald-900 shrink-0"
                              title="نسخ الجملة"
                            >
                              {copiedId === `img-${row.polarity}-${i}` ? (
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
        </div>
      )}

      {/* ٣. جدول استراتيجية فراس مجدي درس إعلام + التوليد الذكي بالذكاء الاصطناعي */}
      {activeGuideTab === "firas" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="font-extrabold text-slate-900 text-base">
                  جدول استراتيجية «فراس مجدي درس إعلام» لتوليد 10 أسطر في العرض فوراً
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  ابتكرها أ. عبدالهادي الخطيب لإنقاذ الطالب عندما يتوقف ذهنه أثناء كتابة العرض — اكتب أي موضوع بالأسفل لتوليد الجمل فوراً أو بالذكاء الاصطناعي:
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={interactiveTopic}
                  onChange={(e) => setInteractiveTopic(e.target.value)}
                  placeholder="اكتب عنوان أي موضوع..."
                  className="rounded-xl border border-emerald-300 bg-emerald-50/50 px-3 py-2 text-xs font-bold text-emerald-950"
                />
                <button
                  type="button"
                  disabled={isGeneratingAiMap}
                  onClick={generateLiveAiMapForTopic}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition disabled:opacity-50"
                >
                  {isGeneratingAiMap ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Bot className="w-3.5 h-3.5" />
                  )}
                  <span>توليد خارطة وصور وشواهد بالذكاء الاصطناعي (AI)</span>
                </button>
              </div>
            </div>

            {aiGeneratedMap && (
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-300 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    خارطة مخصصة مولّدة بواسطة Gemini 2.5 Flash لموضوع: «{interactiveTopic}»
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(aiGeneratedMap, "ai-map-copy")}
                    className="inline-flex items-center gap-1 text-xs font-bold bg-white px-3 py-1 rounded-lg border border-emerald-200 text-emerald-800"
                  >
                    {copiedId === "ai-map-copy" ? (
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
                <div className="whitespace-pre-wrap text-sm text-slate-800 leading-relaxed bg-white p-4 rounded-xl border border-emerald-200">
                  {aiGeneratedMap}
                </div>
              </div>
            )}

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-emerald-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">الرمز</th>
                    <th className="p-3.5">المحور الفكري</th>
                    <th className="p-3.5">صياغة جاهزة للمواضيع الإيجابية</th>
                    <th className="p-3.5">صياغة جاهزة للمواضيع السلبية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {FIRAS_MAJDI_STRATEGY.map((axis) => {
                    const posText = axis.positiveTemplate.replace(
                      /\{topic\}/g,
                      interactiveTopic || "هذا الأمر"
                    );
                    const negText = axis.negativeTemplate.replace(
                      /\{topic\}/g,
                      interactiveTopic || "هذه الظاهرة"
                    );
                    return (
                      <tr key={axis.code} className="align-top hover:bg-slate-50">
                        <td className="p-3.5">
                          <span className="px-3 py-1 rounded-lg bg-emerald-700 text-white font-extrabold text-xs">
                            {axis.code}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="font-extrabold text-slate-900 text-xs">
                            {axis.axisName}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {axis.explanation}
                          </div>
                        </td>
                        <td className="p-3.5 text-xs text-slate-800 font-serif leading-relaxed">
                          <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100 flex items-start justify-between gap-2">
                            <span>«{posText}»</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(posText, `fm-pos-${axis.code}`)}
                              className="text-emerald-700 shrink-0"
                            >
                              {copiedId === `fm-pos-${axis.code}` ? (
                                <Check className="w-4 h-4" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </td>
                        <td className="p-3.5 text-xs text-slate-800 font-serif leading-relaxed">
                          <div className="bg-rose-50/40 p-2.5 rounded-lg border border-rose-100 flex items-start justify-between gap-2">
                            <span>«{negText}»</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(negText, `fm-neg-${axis.code}`)}
                              className="text-rose-700 shrink-0"
                            >
                              {copiedId === `fm-neg-${axis.code}` ? (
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
        </div>
      )}

      {/* ٤. جدول الهيكل الرباعي للمقالة (18 سطراً) وجدول ترفيع العبارات الركيكة */}
      {activeGuideTab === "phrases" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h4 className="font-extrabold text-slate-900 text-base">
              أولاً: جدول الهيكل الرباعي للمقالة الوزارية من 18 سطراً
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-slate-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">الفقرة والحجم</th>
                    <th className="p-3.5">المكونات الثلاثة داخل الفقرة</th>
                    <th className="p-3.5">جمل زينة وربط مرنة (قابلة للنسخ والتخصيص)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {ESSAY_FOUR_PARAGRAPH_STRUCTURE.map((p) => (
                    <tr key={p.id} className="align-top">
                      <td className="p-3.5 font-extrabold text-emerald-900 text-xs">
                        {p.paragraphTitle}
                      </td>
                      <td className="p-3.5 space-y-1 text-xs text-slate-700">
                        {p.threeComponents.map((c, i) => (
                          <div key={i}>{c}</div>
                        ))}
                      </td>
                      <td className="p-3.5 space-y-2">
                        {p.flexibleTemplates.map((tpl, i) => (
                          <div
                            key={i}
                            className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-2 text-xs font-serif"
                          >
                            <span>{tpl}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(tpl, `str-${p.id}-${i}`)}
                              className="text-emerald-700 shrink-0"
                            >
                              {copiedId === `str-${p.id}-${i}` ? (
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
              ثانياً: جدول ترفيع العبارات الركيكة إلى عبارات وزارية بليغة موزونة
            </h4>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-right text-sm">
                <thead className="bg-teal-900 text-white font-bold">
                  <tr>
                    <th className="p-3.5">العبارة العادية / الركيكة</th>
                    <th className="p-3.5">البديل الوزاري البليغ (للعلامة الكاملة)</th>
                    <th className="p-3.5">موضع التوظيف</th>
                    <th className="p-3.5">السمة البلاغية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {PHRASE_UPGRADES_TABLE.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3.5 text-rose-700 line-through text-xs font-semibold">
                        {item.weakPhrase}
                      </td>
                      <td className="p-3.5 font-serif font-bold text-emerald-900 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span>«{item.eloquentUpgrade}»</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopy(item.eloquentUpgrade, `up-${idx}`)
                            }
                            className="text-emerald-700 shrink-0"
                          >
                            {copiedId === `up-${idx}` ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Copy className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5 text-xs text-slate-600">{item.usageContext}</td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                          {item.rhetoricalDevice}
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

      {/* ٥. جدول الأخطاء الإملائية القاتلة وعلامات الترقيم */}
      {activeGuideTab === "spelling" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h4 className="font-extrabold text-slate-900 text-base">
            جدول علامات الترقيم والأساليب الإنشائية والأخطاء الإملائية القاتلة في التصحيح الوزاري
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-right text-sm">
              <thead className="bg-emerald-900 text-white font-bold">
                <tr>
                  <th className="p-3.5">العنصر والرمز</th>
                  <th className="p-3.5">القاعدة الوظيفية في التصحيح الوزاري</th>
                  <th className="p-3.5">أمثلة تطبيقية تضمن علامة المعيار كاملة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {PUNCTUATION_AND_SPELLING_RULES.map((rule, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="p-3.5">
                      <div className="font-extrabold text-slate-900 text-sm">
                        {rule.element}
                      </div>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono font-bold text-xs">
                        {rule.symbol}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs text-slate-700 leading-relaxed">
                      {rule.ministryRule}
                    </td>
                    <td className="p-3.5 font-serif text-sm text-emerald-950 bg-slate-50">
                      <div className="flex items-center justify-between gap-2">
                        <span>{rule.example}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(rule.example, `sp-${idx}`)}
                          className="text-emerald-700 shrink-0"
                        >
                          {copiedId === `sp-${idx}` ? (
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

      {/* ٦. جدول بنك الـ 35 موضوعاً وزارياً للتدريب */}
      {activeGuideTab === "topics35" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">
                بنك الـ 35 موضوعاً وزارياً للتدريب والجدولة (دوسية المفيد 11 + امتحانات السنوات السابقة)
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                اضغط على «تدرّب الآن في المحرر» لأي موضوع لفتحه مباشرة مع الشاهد المقترح
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                "الكل",
                "وطني واجتماعي",
                "أخلاقي وقيمي",
                "علمي وتكنولوجي",
                "تربوي وأسري",
                "وقائي وصحي",
                "وجداني وإنساني",
              ].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    categoryFilter === cat
                      ? "bg-emerald-700 text-white"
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
                  <th className="p-3">عنوان الموضوع الوزاري</th>
                  <th className="p-3">التصنيف والطبيعة</th>
                  <th className="p-3">الشاهد المقترح الجاهز</th>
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
                      <div className="font-bold text-slate-900 text-sm">
                        {topic.title}
                      </div>
                      {topic.keyNote && (
                        <span className="inline-block mt-1 text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                          ★ {topic.keyNote}
                        </span>
                      )}
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                        {topic.category}
                      </span>
                    </td>
                    <td className="p-3 font-serif text-xs text-emerald-900">
                      {topic.suggestedWitness}
                    </td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => onSelectTopicForPractice(topic.title)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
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
    </div>
  );
}
