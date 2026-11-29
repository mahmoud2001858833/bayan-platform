"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  ArrowUpRight,
  RefreshCw,
  Compass,
  BookOpenCheck,
  Wand2,
  Loader2,
  MapPin,
  Lightbulb,
} from "lucide-react";
import { MINISTRY_35_TOPICS } from "@/data/ministryKnowledgeBase";
import {
  ENGLISH_35_MINISTRY_TOPICS,
  EnglishArtGenre,
} from "@/data/englishMinistryKnowledgeBase";

export interface DailyExpressionItem {
  id: number;
  phrase: string;
  meaning: string;
  whereToUse: string;
  suitableTopics: string;
  exampleInContext: string;
}

export const ARABIC_DAILY_EXPRESSIONS: DailyExpressionItem[] = [
  {
    id: 1,
    phrase: "شريانٌ نابضٌ بالحياةِ وركيزةٌ تَسمو بها النفوس",
    meaning:
      "استعارة بليغة تشبّه الفكرة الإيجابية بالشريان الذي يمدّ الجسد بالحياة وبالعمود المتين الذي يرفع البناء.",
    whereToUse:
      "تُكتب في مطلع الفقرة الأولى من العرض أو في نهاية المقدمة لإبراز الأهمية الجوهرية للموضوع.",
    suitableTopics:
      "جميع المواضيع الإيجابية (العلم، العمل، التسامح، القراءة، العطاء، بر الوالدين).",
    exampleInContext:
      "إنّ القراءةَ شريانٌ نابضٌ بالحياةِ وركيزةٌ تسمو بها النفوسُ نحوَ آفاقِ المعرفةِ والإبداع.",
  },
  {
    id: 2,
    phrase: "آفةٌ صامتةٌ تستنزفُ الطاقاتِ وتنخرُ في جسدِ المجتمع",
    meaning:
      "صورة فنية تشبّه الظاهرة السلبية بمرض خفيّ يضعف القوة ويهدد تماسك المجتمع.",
    whereToUse:
      "تُوظّف في الفقرة الأولى من العرض عند تشخيص خطورة الظاهرة السلبية وآثارها.",
    suitableTopics:
      "المواضيع السلبية والتحديات (البطالة، العنف، الإشاعات، الإسراف، التلوث، الإدمان الرقمي).",
    exampleInContext:
      "غدتِ الشائعاتُ الإلكترونيةُ آفةً صامتةً تستنزفُ الطاقاتِ وتنخرُ في جسدِ المجتمعِ إنْ غابَ عنها الوعيُ الرشيد.",
  },
  {
    id: 3,
    phrase: "تتعانقُ فيها الإرادةُ الصادقةُ معَ العملِ الدؤوب",
    meaning:
      "استعارة مكنية جميلة تصوّر الإرادة والعمل شخصين يتعانقان ويتحدان لتحقيق النجاح.",
    whereToUse:
      "تُكتب في فقرة الحلول والمقترحات (الفقرة الثالثة) أو في الخاتمة عند الدعوة للعمل.",
    suitableTopics:
      "مواضيع الطموح، الشباب، النهضة، الاعتماد على الذات، والمبادرات المجتمعية.",
    exampleInContext:
      "لا تتحققُ النهضةُ بالتمنّي، بل بوقفةٍ جادّةٍ تتعانقُ فيها الإرادةُ الصادقةُ معَ العملِ الدؤوب.",
  },
  {
    id: 4,
    phrase: "بوصلةٌ هاديةٌ تقي الإنسانَ تيهَ الطريقِ وعثراتِ المسير",
    meaning:
      "تشبيه بليغ يصوّر القيمة الأخلاقية أو الفكرية بالبوصلة التي ترشد المسافر وتحميه من الضياع.",
    whereToUse:
      "تُكتب في المقدمة أو في بداية العرض لبيان دور الأخلاق أو الوعي أو العلم في توجيه السلوك.",
    suitableTopics:
      "مواضيع الأخلاق، الوسطية والاعتدال، اختيار الصديق، الوعي الفكري، والتربية.",
    exampleInContext:
      "يمثّلُ الاعتدالُ في الحياةِ بوصلةً هاديةً تقي الإنسانَ تيهَ الطريقِ وعثراتِ المسير.",
  },
  {
    id: 5,
    phrase: "مرآةٌ صافيةٌ تعكسُ رقيَّ الفكرِ ونُبلَ المعدن",
    meaning:
      "تشبيه يجعل السلوك الحسن مرآةً تكشف عن جمال باطن الإنسان وسموّ تربيته.",
    whereToUse:
      "تُكتب في العرض عند ربط السلوك الخارجي للفرد بقيمه وأخلاقه الداخلية.",
    suitableTopics:
      "مواضيع الكلمة الطيبة، التواضع، الحوار، آداب التعامل، والعمل التطوعي.",
    exampleInContext:
      "إنّ الكلمةَ الطيبةَ مرآةٌ صافيةٌ تعكسُ رقيَّ الفكرِ ونُبلَ المعدنِ في تعاملِ الإنسانِ معَ الآخرين.",
  },
  {
    id: 6,
    phrase: "درعٌ حصينٌ تتكسّرُ على صخرتهِ عواصفُ التحديات",
    meaning:
      "صورة فنية مركبة تجمع بين استعارة الدرع الحامي والصخرة الثابتة أمام الرياح العاتية.",
    whereToUse:
      "تُكتب في العرض أو الخاتمة لإبراز أثر التماسك الأسري أو الوطني أو العلمي في مواجهة الأزمات.",
    suitableTopics:
      "مواضيع الأسرة، الوحدة الوطنية، الأمن، الصبر، والتعليم.",
    exampleInContext:
      "يظلُّ التلاحمُ المجتمعيُّ درعاً حصيناً تتكسّرُ على صخرتهِ عواصفُ التحدياتِ وتقلّباتُ الزمان.",
  },
  {
    id: 7,
    phrase: "واحةٌ وارفةُ الظلالِ يَستظلُّ بفيئها القاصي والداني",
    meaning:
      "تشبيه يصوّر العطاء أو الأمان أو العلم بواحة خضراء ممتدة الظل ينتفع بها الجميع.",
    whereToUse:
      "تُكتب في وصف أثر العطاء أو التسامح أو الوطن في حياة الناس.",
    suitableTopics:
      "مواضيع السعادة في العطاء، التراحم، الوطن، والعمل الخيري.",
    exampleInContext:
      "حينَ يسودُ التسامحُ يغدو المجتمعُ واحةً وارفةَ الظلالِ يستظلُّ بفيئها القاصي والداني.",
  },
  {
    id: 8,
    phrase: "جسرٌ متينٌ يعبرُ بالأجيالِ من ضفّةِ الواقعِ إلى آفاقِ المستقبل",
    meaning:
      "تشبيه بليغ يصوّر التطوير أو العلم أو التكنولوجيا بجسر يربط الحاضر بالمستقبل المشرق.",
    whereToUse:
      "ممتازة جداً للمقدمة أو الخاتمة في المواضيع العلمية والمستقبلية.",
    suitableTopics:
      "مواضيع الذكاء الاصطناعي، التعليم، الإبداع، ريادة الأعمال، والشباب.",
    exampleInContext:
      "يُعدُّ البحثُ العلميُّ جسراً متيناً يعبرُ بالأجيالِ من ضفّةِ الواقعِ إلى آفاقِ المستقبلِ الواعد.",
  },
];

export const ENGLISH_DAILY_EXPRESSIONS: DailyExpressionItem[] = [
  {
    id: 1,
    phrase: "a double-edged sword that demands wisdom and regulation",
    meaning:
      "سلاح ذو حدين يتطلب الحكمة والتنظيم — تعبير أكاديمي بليغ لوصف أي ظاهرة لها إيجابيات وسلبيات.",
    whereToUse:
      "يُكتب في نهاية المقدمة (Thesis Statement) أو في بداية فقرة العرض الثانية عند الموازنة بين الآراء.",
    suitableTopics:
      "مواضيع التكنولوجيا، الذكاء الاصطناعي، وسائل التواصل الاجتماعي، والعولمة.",
    exampleInContext:
      "Ultimately, artificial intelligence remains a double-edged sword that demands wisdom and regulation.",
  },
  {
    id: 2,
    phrase: "serves as a pivotal cornerstone for sustainable progress",
    meaning:
      "يمثّل حجر زاوية محورياً للتقدم المستدام — يرفع مستوى المفردات (Lexical Resource) إلى C1.",
    whereToUse:
      "يُكتب في الجملة المفتاحية (Topic Sentence) للفقرة الأولى من العرض.",
    suitableTopics:
      "مواضيع التعليم، الطاقة المتجددة، الصحة، العمل التطوعي، والاقتصاد.",
    exampleInContext:
      "First and foremost, quality education serves as a pivotal cornerstone for sustainable progress.",
  },
  {
    id: 3,
    phrase: "Not only does it empower individuals, but it also enriches society",
    meaning:
      "لا يقتصر أثره على تمكين الأفراد فحسب، بل يثري المجتمع بأسره — أسلوب قلب قواعدي (Negative Inversion) يمنح تميزاً في معيار اللغة.",
    whereToUse:
      "يُكتب في وسط فقرة العرض الأولى عند تعداد فوائد ومزايا الموضوع.",
    suitableTopics:
      "مواضيع القراءة، تعلم اللغات، العمل الحر، والمبادرات الشبابية.",
    exampleInContext:
      "Not only does lifelong learning empower individuals, but it also enriches society as a whole.",
  },
  {
    id: 4,
    phrase: "requires concerted efforts from individuals, families, and policymakers alike",
    meaning:
      "يتطلب جهوداً متضافرة من الأفراد والأسر وصنّاع القرار على حدّ سواء.",
    whereToUse:
      "مثالي جداً لفقرة الخاتمة (Conclusion) أو فقرة التوصيات في التقارير (Reports).",
    suitableTopics:
      "جميع مواضيع حل المشكلات، البيئة، ترشيد المياه، وتخفيف الازدحام.",
    exampleInContext:
      "In conclusion, overcoming this challenge requires concerted efforts from individuals, families, and policymakers alike.",
  },
  {
    id: 5,
    phrase: "triggers far-reaching repercussions across social and economic spheres",
    meaning:
      "يُحدث تداعيات بعيدة المدى في الميادين الاجتماعية والاقتصادية.",
    whereToUse:
      "يُكتب في فقرة العرض عند تحليل نتائج وأبعاد مشكلة أو ظاهرة معينة.",
    suitableTopics:
      "مواضيع البطالة، هجرة العقول، التغير المناخي، والتضخم.",
    exampleInContext:
      "Ignoring youth unemployment triggers far-reaching repercussions across social and economic spheres.",
  },
];

const WHEEL_COLORS = [
  "#059669", // emerald-600
  "#0d9488", // teal-600
  "#0284c7", // sky-600
  "#4f46e5", // indigo-600
  "#7c3aed", // violet-600
  "#d97706", // amber-600
  "#e11d48", // rose-600
  "#0f766e", // teal-700
  "#2563eb", // blue-600
  "#9333ea", // purple-600
  "#ea580c", // orange-600
  "#15803d", // green-700
];

interface DailyExpressionAndWheelProps {
  subject: "arabic" | "english";
  apiKey?: string;
  compactBanner?: boolean;
  onInsertExpressionIntoEditor: (phrase: string) => void;
  onSelectRandomTopic: (topicTitle: string, genre?: EnglishArtGenre) => void;
  onOpenFullTab?: () => void;
}

export default function DailyExpressionAndWheel({
  subject,
  apiKey = "",
  compactBanner = false,
  onInsertExpressionIntoEditor,
  onSelectRandomTopic,
  onOpenFullTab,
}: DailyExpressionAndWheelProps) {
  const isEnglish = subject === "english";
  const expressionsList = isEnglish
    ? ENGLISH_DAILY_EXPRESSIONS
    : ARABIC_DAILY_EXPRESSIONS;

  // اختيار عبارة اليوم تلقائياً بناءً على تاريخ اليوم
  const dayOfYear = Math.floor(Date.now() / 86400000);
  const [currentIndex, setCurrentIndex] = useState<number>(
    dayOfYear % expressionsList.length
  );
  const [customAiExpression, setCustomAiExpression] =
    useState<DailyExpressionItem | null>(null);
  const [isGeneratingPhrase, setIsGeneratingPhrase] = useState(false);
  const [copied, setCopied] = useState(false);

  // حالة عجلة الحظ الدوارة
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [selectedWheelTopic, setSelectedWheelTopic] = useState<{
    title: string;
    category: string;
    tip: string;
    genre?: EnglishArtGenre;
  } | null>(null);
  const [showQuickWheelModal, setShowQuickWheelModal] = useState(false);

  const currentExpr =
    customAiExpression || expressionsList[currentIndex % expressionsList.length];

  const handleNextExpression = () => {
    setCustomAiExpression(null);
    setCurrentIndex((prev) => (prev + 1) % expressionsList.length);
  };

  const handleGenerateNewAiExpression = async () => {
    setIsGeneratingPhrase(true);
    try {
      const prompt = isEnglish
        ? `أعطني عبارة أكاديمية إنجليزية بليغة جداً (B2/C1 Idiom or Collocation) تصلح للتوظيف في مواضيع التعبير الوزاري الإنجليزي.
أرجع النتيجة بصيغة JSON فقط بهذا الشكل:
{
  "phrase": "العبارة الإنجليزية",
  "meaning": "معناها وشرحها البلاغي بالعربية",
  "whereToUse": "أين ومتى تُكتب في المقال (مقدمة/عرض/خاتمة)",
  "suitableTopics": "المواضيع التي تناسبها",
  "exampleInContext": "جملة إنجليزية كاملة توظف العبارة"
}`
        : `أعطني عبارة أدبية بلاغية عربية رشيقة وجديدة (صورة فنية أو تركيب بليغ غير مستهلك) يصلح للتوظيف في مواضيع التعبير.
أرجع النتيجة بصيغة JSON فقط بهذا الشكل:
{
  "phrase": "العبارة البلاغية المشكولة",
  "meaning": "معناها وسر جمالها البلاغي",
  "whereToUse": "أين ومتى تُكتب في التعبير (مقدمة/عرض/خاتمة)",
  "suitableTopics": "أنواع المواضيع التي تناسبها",
  "exampleInContext": "جملة تامة توظف العبارة في سياق تعبيري"
}`;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: prompt }],
          subject,
          apiKey,
        }),
      });
      const data = await res.json();
      if (data.reply) {
        const firstBrace = data.reply.indexOf("{");
        const lastBrace = data.reply.lastIndexOf("}");
        if (firstBrace !== -1 && lastBrace > firstBrace) {
          const parsed = JSON.parse(data.reply.slice(firstBrace, lastBrace + 1));
          setCustomAiExpression({
            id: Date.now(),
            phrase: parsed.phrase || currentExpr.phrase,
            meaning: parsed.meaning || currentExpr.meaning,
            whereToUse: parsed.whereToUse || currentExpr.whereToUse,
            suitableTopics: parsed.suitableTopics || currentExpr.suitableTopics,
            exampleInContext:
              parsed.exampleInContext || currentExpr.exampleInContext,
          });
          return;
        }
      }
      handleNextExpression();
    } catch {
      handleNextExpression();
    } finally {
      setIsGeneratingPhrase(false);
    }
  };

  const spinTheWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setSelectedWheelTopic(null);

    const extraSpins = 5 + Math.floor(Math.random() * 4); // 5 to 8 full turns
    const randomDegree = Math.floor(Math.random() * 360);
    const nextRotation = wheelRotation + extraSpins * 360 + randomDegree;
    setWheelRotation(nextRotation);

    setTimeout(() => {
      if (isEnglish) {
        const randomItem =
          ENGLISH_35_MINISTRY_TOPICS[
            Math.floor(Math.random() * ENGLISH_35_MINISTRY_TOPICS.length)
          ];
        setSelectedWheelTopic({
          title: randomItem.title,
          category: `${randomItem.arabicTitle} (${randomItem.suggestedGenre.toUpperCase()})`,
          tip: randomItem.keyVocabulary.join(" • "),
          genre: randomItem.suggestedGenre,
        });
      } else {
        const randomItem =
          MINISTRY_35_TOPICS[
            Math.floor(Math.random() * MINISTRY_35_TOPICS.length)
          ];
        setSelectedWheelTopic({
          title: randomItem.title,
          category: randomItem.category,
          tip:
            randomItem.keyNote ||
            randomItem.suggestedWitness ||
            "ناقش أثر الموضوع على الفرد والمجتمع بأسلوب مترابط.",
        });
      }
      setIsSpinning(false);
    }, 3400);
  };

  const copyPhrase = () => {
    navigator.clipboard.writeText(currentExpr.phrase);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // العرض المختصر أعلى المحرر
  if (compactBanner) {
    return (
      <>
        <div className="bg-gradient-to-l from-amber-50 via-emerald-50/70 to-teal-50/70 rounded-2xl border border-amber-200/80 p-4 shadow-2xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 font-black shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-200/80 text-amber-950">
                  ✨ العبارة اليومية الذهبية للتعبير
                </span>
                <span className="text-xs text-slate-600 font-semibold">
                  {currentExpr.whereToUse}
                </span>
              </div>
              <div
                dir={isEnglish ? "ltr" : "rtl"}
                className="text-sm sm:text-base font-black text-emerald-950 font-serif"
              >
                «{currentExpr.phrase}»
              </div>
              <p className="text-xs text-slate-600">
                <strong className="text-slate-800">معناها:</strong>{" "}
                {currentExpr.meaning}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onInsertExpressionIntoEditor(currentExpr.phrase)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-2xs"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>وظّفها في المحرر</span>
            </button>
            <button
              type="button"
              onClick={handleNextExpression}
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition"
              title="عرض عبارة أخرى"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>عبارة أخرى</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setShowQuickWheelModal(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-l from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-extrabold transition shadow-xs"
            >
              <Compass className="w-4 h-4 animate-spin-slow" />
              <span>🎡 عجلة اختيار موضوع عشوائي</span>
            </button>
            {onOpenFullTab && (
              <button
                type="button"
                onClick={onOpenFullTab}
                className="text-xs font-bold text-emerald-800 hover:underline px-2 py-1"
              >
                فتح القسم الكامل ←
              </button>
            )}
          </div>
        </div>

        {/* نافذة العجلة السريعة عند الضغط عليها من أعلى المحرر */}
        {showQuickWheelModal && (
          <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 relative animate-fadeIn">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <span>🎡 عجلة المواضيع العشوائية</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowQuickWheelModal(false)}
                  className="text-slate-400 hover:text-slate-700 text-sm font-bold"
                >
                  إغلاق ✕
                </button>
              </div>

              <div className="flex flex-col items-center space-y-4">
                {/* مؤشر العجلة العلوي */}
                <div className="relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[20px] border-t-amber-500 drop-shadow-md" />
                  <svg
                    viewBox="0 0 200 200"
                    className="w-56 h-56 rounded-full shadow-xl border-4 border-slate-900"
                    style={{
                      transform: `rotate(${wheelRotation}deg)`,
                      transition: isSpinning
                        ? "transform 3.4s cubic-bezier(0.15, 0.85, 0.25, 1)"
                        : "none",
                    }}
                  >
                    {WHEEL_COLORS.map((color, idx) => {
                      const totalSlices = WHEEL_COLORS.length;
                      const startAngle = (idx * 360) / totalSlices;
                      const endAngle = ((idx + 1) * 360) / totalSlices;
                      const startRad = ((startAngle - 90) * Math.PI) / 180;
                      const endRad = ((endAngle - 90) * Math.PI) / 180;
                      const x1 = 100 + 100 * Math.cos(startRad);
                      const y1 = 100 + 100 * Math.sin(startRad);
                      const x2 = 100 + 100 * Math.cos(endRad);
                      const y2 = 100 + 100 * Math.sin(endRad);
                      const midAngle = (startAngle + endAngle) / 2;
                      const midRad = ((midAngle - 90) * Math.PI) / 180;
                      const tx = 100 + 65 * Math.cos(midRad);
                      const ty = 100 + 65 * Math.sin(midRad);

                      return (
                        <g key={idx}>
                          <path
                            d={`M 100 100 L ${x1} ${y1} A 100 100 0 0 1 ${x2} ${y2} Z`}
                            fill={color}
                            stroke="#ffffff"
                            strokeWidth="1.5"
                          />
                          <text
                            x={tx}
                            y={ty}
                            fill="#ffffff"
                            fontSize="9"
                            fontWeight="bold"
                            textAnchor="middle"
                            dominantBaseline="middle"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      );
                    })}
                    <circle
                      cx="100"
                      cy="100"
                      r="20"
                      fill="#0f172a"
                      stroke="#f59e0b"
                      strokeWidth="4"
                    />
                  </svg>
                </div>

                <button
                  type="button"
                  disabled={isSpinning}
                  onClick={spinTheWheel}
                  className="px-7 py-3 rounded-2xl bg-gradient-to-l from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-black text-sm shadow-lg transition disabled:opacity-50"
                >
                  {isSpinning
                    ? "جاري دوران العجلة... 🎡"
                    : "لفّ العجلة واختر لي موضوعاً عشوائياً! 🎰"}
                </button>

                {selectedWheelTopic && (
                  <div className="w-full p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 space-y-2 text-center animate-fadeIn">
                    <div className="text-xs font-extrabold text-emerald-700">
                      🎉 الموضوع الذي وقفت عليه العجلة:
                    </div>
                    <div className="text-base font-black text-slate-900">
                      «{selectedWheelTopic.title}»
                    </div>
                    <div className="text-xs text-slate-600">
                      <strong>المجال:</strong> {selectedWheelTopic.category} —{" "}
                      <strong>فكرة مساعدة:</strong> {selectedWheelTopic.tip}
                    </div>
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectRandomTopic(
                            selectedWheelTopic.title,
                            selectedWheelTopic.genre
                          );
                          setShowQuickWheelModal(false);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        <span>اعتمد هذا الموضوع وابدأ الكتابة الآن ✍️</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // العرض الكامل لتبويب «العبارة اليومية وعجلة المواضيع»
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* القسم الأول: بطاقة العبارة اليومية الذهبية للتعبير (7 أعمدة) */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-l from-amber-500 via-orange-500 to-emerald-800 text-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center">
                  <BookOpenCheck className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold bg-black/25 px-2.5 py-0.5 rounded-full">
                    تتجدد يومياً لإثراء حصيلتك الأسلوبية
                  </span>
                  <h2 className="text-xl font-black mt-1">
                    ✨ العبارة اليومية الذهبية للتعبير
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleNextExpression}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>عبارة تالية</span>
                </button>
                <button
                  type="button"
                  disabled={isGeneratingPhrase}
                  onClick={handleGenerateNewAiExpression}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-extrabold transition disabled:opacity-50"
                >
                  {isGeneratingPhrase ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Wand2 className="w-3.5 h-3.5" />
                  )}
                  <span>توليد عبارة جديدة (AI)</span>
                </button>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* العبارة البارزة */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-amber-50/70 to-emerald-50/40 border-2 border-amber-200/80 text-center space-y-3">
              <div className="text-xs font-bold text-amber-800">
                العبارة المختارة لتوظيفها في موضوعك:
              </div>
              <div
                dir={isEnglish ? "ltr" : "rtl"}
                className="text-xl sm:text-2xl font-black text-slate-900 font-serif leading-relaxed"
              >
                «{currentExpr.phrase}»
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onInsertExpressionIntoEditor(currentExpr.phrase)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-xs transition"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>إدراج العبارة في المحرر الآن ✍️</span>
                </button>
                <button
                  type="button"
                  onClick={copyPhrase}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700">تم النسخ!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>نسخ العبارة</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* تفاصيل المعنى وأين تكتب وكيف توظف */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <span>معناها وسرّ جمالها البلاغي:</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {currentExpr.meaning}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5">
                <div className="text-xs font-extrabold text-teal-800 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-teal-600" />
                  <span>أين ومتى تُكتب في التعبير؟</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {currentExpr.whereToUse}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <div className="text-xs font-extrabold text-emerald-900">
                📌 المواضيع التي تناسبها:
              </div>
              <p className="text-xs text-emerald-800">
                {currentExpr.suitableTopics}
              </p>
              <div className="pt-2 border-t border-emerald-200/70">
                <div className="text-xs font-extrabold text-slate-800 mb-1">
                  مثال تطبيقي جاهز داخل جملة:
                </div>
                <p
                  dir={isEnglish ? "ltr" : "rtl"}
                  className="text-sm font-serif font-bold text-slate-900 bg-white p-3 rounded-xl border border-emerald-200"
                >
                  {currentExpr.exampleInContext}
                </p>
              </div>
            </div>

            {/* قائمة سريعة بجميع العبارات اليومية لاختيار أي منها */}
            <div className="pt-2">
              <div className="text-xs font-bold text-slate-500 mb-2">
                تصفّح مكتبة العبارات المختارة:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {expressionsList.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCustomAiExpression(null);
                      setCurrentIndex(idx);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                      !customAiExpression &&
                      currentIndex % expressionsList.length === idx
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    عبارة #{idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* القسم الثاني: عجلة الحظ الدوارة لاختيار موضوع عشوائي (5 أعمدة) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-l from-indigo-900 via-violet-900 to-slate-900 text-white p-6">
            <h2 className="text-xl font-black flex items-center gap-2">
              <span>🎡 عجلة المواضيع العشوائية</span>
            </h2>
            <p className="text-xs text-indigo-200 mt-1">
              اضغط على العجلة لتدور وتختار لك موضوع تعبير عشوائي تتدرب على كتابته الآن!
            </p>
          </div>

          <div className="p-6 flex flex-col items-center space-y-5">
            {/* العجلة الرسومية المتحركة */}
            <div className="relative my-2">
              {/* المؤشر العلوي الثابت */}
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-amber-500 drop-shadow-md" />

              <svg
                viewBox="0 0 220 220"
                className="w-64 h-64 rounded-full shadow-2xl border-4 border-slate-900 cursor-pointer"
                onClick={spinTheWheel}
                style={{
                  transform: `rotate(${wheelRotation}deg)`,
                  transition: isSpinning
                    ? "transform 3.4s cubic-bezier(0.15, 0.85, 0.25, 1)"
                    : "none",
                }}
              >
                {WHEEL_COLORS.map((color, idx) => {
                  const totalSlices = WHEEL_COLORS.length;
                  const startAngle = (idx * 360) / totalSlices;
                  const endAngle = ((idx + 1) * 360) / totalSlices;
                  const startRad = ((startAngle - 90) * Math.PI) / 180;
                  const endRad = ((endAngle - 90) * Math.PI) / 180;
                  const x1 = 110 + 110 * Math.cos(startRad);
                  const y1 = 110 + 110 * Math.sin(startRad);
                  const x2 = 110 + 110 * Math.cos(endRad);
                  const y2 = 110 + 110 * Math.sin(endRad);
                  const midAngle = (startAngle + endAngle) / 2;
                  const midRad = ((midAngle - 90) * Math.PI) / 180;
                  const tx = 110 + 72 * Math.cos(midRad);
                  const ty = 110 + 72 * Math.sin(midRad);

                  return (
                    <g key={idx}>
                      <path
                        d={`M 110 110 L ${x1} ${y1} A 110 110 0 0 1 ${x2} ${y2} Z`}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      <text
                        x={tx}
                        y={ty}
                        fill="#ffffff"
                        fontSize="10"
                        fontWeight="bold"
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        موضوع {idx + 1}
                      </text>
                    </g>
                  );
                })}
                <circle
                  cx="110"
                  cy="110"
                  r="24"
                  fill="#0f172a"
                  stroke="#f59e0b"
                  strokeWidth="4"
                />
                <text
                  x="110"
                  y="110"
                  fill="#fbbf24"
                  fontSize="9"
                  fontWeight="bold"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  لفّ!
                </text>
              </svg>
            </div>

            <button
              type="button"
              disabled={isSpinning}
              onClick={spinTheWheel}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-l from-indigo-600 via-violet-600 to-amber-600 hover:opacity-95 text-white font-black text-sm shadow-lg transition disabled:opacity-50"
            >
              {isSpinning
                ? "🎡 العجلة تدور الآن... انتظر الموضوع!"
                : "🎰 اضغط هنا للفّ العجلة واختيار موضوع عشوائي"}
            </button>

            {selectedWheelTopic ? (
              <div className="w-full p-5 rounded-2xl bg-gradient-to-b from-emerald-50 to-white border-2 border-emerald-400 space-y-3 text-center shadow-sm animate-fadeIn">
                <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-200 text-emerald-950 text-[11px] font-black">
                  🎯 موضوعك العشوائي المختار
                </span>
                <h3
                  dir={isEnglish ? "ltr" : "rtl"}
                  className="text-base sm:text-lg font-black text-slate-900"
                >
                  «{selectedWheelTopic.title}»
                </h3>
                <p className="text-xs text-slate-600">
                  <strong>التصنيف:</strong> {selectedWheelTopic.category}
                </p>
                <p className="text-xs text-emerald-800 bg-white p-2.5 rounded-xl border border-emerald-200">
                  <strong>💡 زاوية مقترحة للكتابة:</strong>{" "}
                  {selectedWheelTopic.tip}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onSelectRandomTopic(
                      selectedWheelTopic.title,
                      selectedWheelTopic.genre
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>اعتمد هذا الموضوع وافتحه في المحرر الآن ✍️</span>
                </button>
              </div>
            ) : (
              <div className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center text-xs text-slate-500">
                اضغط على العجلة أو الزر أعلاه لتختار لك المنصة موضوعاً عشوائياً من بنك المواضيع الوزارية!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
