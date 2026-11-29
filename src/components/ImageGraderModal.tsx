"use client";

import React, { useRef, useState } from "react";
import {
  Camera,
  Upload,
  FileImage,
  Trash2,
  Sparkles,
  Loader2,
  CheckCircle2,
  Eye,
  Info,
  Wand2,
} from "lucide-react";
import { ArtGenre, GradingScale } from "@/data/ministryKnowledgeBase";
import { EnglishArtGenre } from "@/data/englishMinistryKnowledgeBase";
import { EvaluationResult } from "@/lib/ministryAnalyzer";
import EvaluationReportView from "./EvaluationReportView";

interface ImageGraderModalProps {
  topicTitle: string;
  scale: GradingScale;
  genre: ArtGenre | EnglishArtGenre;
  subject?: "arabic" | "english";
  apiKey: string;
  onEvaluationComplete?: (result: EvaluationResult) => void;
  onApplyModelToEditor?: (modelText: string) => void;
}

export default function ImageGraderModal({
  topicTitle,
  scale,
  genre,
  subject = "arabic",
  apiKey,
  onEvaluationComplete,
  onApplyModelToEditor,
}: ImageGraderModalProps) {
  const [image1, setImage1] = useState<string | null>(null);
  const [image2, setImage2] = useState<string | null>(null);
  const [image1Name, setImage1Name] = useState<string>("");
  const [image2Name, setImage2Name] = useState<string>("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [evalResult, setEvalResult] = useState<EvaluationResult | null>(null);
  const [previewZoomUrl, setPreviewZoomUrl] = useState<string | null>(null);

  const fileInput1Ref = useRef<HTMLInputElement>(null);
  const fileInput2Ref = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File | undefined, slot: 1 | 2) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("يرجى اختيار ملف صورة صالح (JPG, PNG, WEBP).");
      return;
    }
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      if (slot === 1) {
        setImage1(base64);
        setImage1Name(file.name);
      } else {
        setImage2(base64);
        setImage2Name(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  // توليد ورقتي إجابة وزاريتين تجريبيتين بخط اليد (عربي أو إنجليزي) للمعاينة والاختبار الفوري
  const loadSampleHandwrittenPages = () => {
    const isEn = subject === "english";

    const createPageCanvas = (pageNum: 1 | 2): string => {
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 1050;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";

      ctx.fillStyle = "#fdfbf7";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(35, 35, canvas.width - 70, canvas.height - 70);

      ctx.fillStyle = isEn ? "#1e40af" : "#0f766e";
      ctx.font = "bold 19px Cairo, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(
        isEn
          ? `دفتر الإجابة الوزاري - مبحث اللغة الإنجليزية (Page ${pageNum} of 2)`
          : `دفتر الإجابة الوزاري - مبحث اللغة العربية (الصفحة ${
              pageNum === 1 ? "الأولى" : "الثانية"
            })`,
        canvas.width - 55,
        75
      );

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1;
      for (let y = 130; y < canvas.height - 60; y += 48) {
        ctx.beginPath();
        ctx.moveTo(55, y);
        ctx.lineTo(canvas.width - 55, y);
        ctx.stroke();
      }

      ctx.strokeStyle = "#fecdd3";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const marginX = isEn ? 90 : canvas.width - 90;
      ctx.moveTo(marginX, 100);
      ctx.lineTo(marginX, canvas.height - 50);
      ctx.stroke();

      ctx.fillStyle = "#1e293b";

      if (isEn) {
        if (pageNum === 1) {
          ctx.textAlign = "center";
          ctx.font = "bold 21px Georgia, serif";
          ctx.fillText(topicTitle.slice(0, 58), canvas.width / 2, 122);

          ctx.textAlign = "left";
          ctx.font = "italic 19px Georgia, serif";
          const enLines1 = [
            "    It is widely acknowledged that this topic plays a pivotal",
            "role in our modern world. Nowadays, many people discuss its",
            "advantages and disadvantages in society.",
            "",
            "    On the one hand, embracing this field offers numerous",
            "benefits for individuals and students. Furthermore, it",
            "enhances productivity and opens new doors for innovation.",
            "For instance, schools in Jordan have started integrating",
            "modern methods to prepare youth for the future job market.",
            "",
            "    On the other hand, some people worry about its negative",
            "effects if it is used without proper guidance.",
          ];
          enLines1.forEach((line, idx) => {
            ctx.fillText(line, 105, 170 + idx * 48);
          });
        } else {
          ctx.textAlign = "left";
          ctx.font = "italic 19px Georgia, serif";
          const enLines2 = [
            "Consequently, families, educators, and the government",
            "must work hand in hand to raise public awareness and",
            "establish clear regulations that protect our society.",
            "",
            "    In conclusion, taking everything into account, I firmly",
            "believe that the benefits far outweigh the drawbacks when",
            "used wisely. Therefore, we should harness its positive",
            "potential in our beloved country, Jordan, to build a",
            "brighter and more prosperous future for all.",
          ];
          enLines2.forEach((line, idx) => {
            ctx.fillText(line, 105, 170 + idx * 48);
          });
        }
      } else {
        if (pageNum === 1) {
          ctx.textAlign = "center";
          ctx.font = "bold 25px Amiri, serif";
          ctx.fillText(topicTitle, canvas.width / 2, 122);

          ctx.textAlign = "right";
          ctx.font = "21px Amiri, serif";
          const linesPage1 = [
            "    ان هذا الموضوع من المواضيع المهمه في الحياه، حيث يؤثر علي الفرد",
            "والمجتمع بشكل كبير؛ لأن الإهتمام به يقود الى النجاح والتقدم في",
            "وطنا الغالي الاردن. فكيف يمكننا تعزيز هذا الأمر في حياتنا؟",
            "",
            "    إذا بحثنا عن الحقيقة في هذا الموضوع، فسنجد أنه يمثل شريان",
            "الحياة ودرع المجتمع الحصين، إذ إن أثره يمتد ليشمل مختلف ميادين",
            "البناء والعطاء، ومصداق ذلك قول الله تعالى: «وقل اعملوا فسيرى",
            "الله عملكم ورسوله والمؤمنون»، ففي هذه الآية الكريمة دعوة",
            "صريحة إلى العمل الجاد والاعتدال والاتزان في شؤون الحياة.",
            "",
            "    ومن الجدير بالذكر أن المسؤوليه تقع على عاتق الفرد الواعي",
            "والاسره المربيه والمدرسه في غرس هذه القيم منذ الصغر؛",
          ];

          linesPage1.forEach((line, idx) => {
            ctx.fillText(line, canvas.width - 105, 170 + idx * 48);
          });
        } else {
          ctx.textAlign = "right";
          ctx.font = "21px Amiri, serif";
          const linesPage2 = [
            "كما تلعب وسائل الاعلام المرئيه والمسموعه ومواقع التواصل",
            "الاجتماعي دوراً بارزاً في توجيه الرأي العام ونشر الوعي؛",
            "فما أحوجنا اليوم إلى تضافر الجهود وتكاتف السواعد لبناء",
            "مجتمع قوي متماسك!",
            "",
            "    ولعل أسعد الناس هو من يستطيع أن يحيا بنجاح واتزان؛",
            "فخلاصة القول إن علينا تفعيل هذا الدور الإيجابي في وطننا",
            "العزيز الأردن، لما له من أثر عظيم في رفعة البلاد والعباد",
            "وصناعة مستقبل مشرق للأجيال القادمة.",
          ];
          linesPage2.forEach((line, idx) => {
            ctx.fillText(line, canvas.width - 105, 170 + idx * 48);
          });
        }
      }

      return canvas.toDataURL("image/jpeg", 0.9);
    };

    setImage1(createPageCanvas(1));
    setImage1Name(
      isEn ? "english_page1_handwriting.jpg" : "arabic_page1_handwriting.jpg"
    );
    setImage2(createPageCanvas(2));
    setImage2Name(
      isEn ? "english_page2_continuation.jpg" : "arabic_page2_continuation.jpg"
    );
    setErrorMsg(null);
  };

  const handleEvaluateImages = async () => {
    if (!image1) {
      setErrorMsg("يرجى رفع الصورة الأولى (الصفحة الأولى من دفتر الإجابة) أولاً.");
      return;
    }

    setIsEvaluating(true);
    setEvalResult(null);
    setErrorMsg(null);

    try {
      const response = await fetch(`/api/evaluate-images?t=${Date.now()}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          image1,
          image2,
          topicTitle,
          scale,
          genre,
          subject,
          runId: Date.now(),
          apiKey,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "تعذّر تحليل الصور المرفوعة.");
      }

      setEvalResult(data);
      if (onEvaluationComplete) {
        onEvaluationComplete(data);
      }
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ غير متوقع أثناء فحص الصور."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-l from-teal-900 via-emerald-900 to-slate-900 text-white p-5 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-bold">
            <Camera className="w-3.5 h-3.5" />
            <span>
              {subject === "english"
                ? "English Handwriting Vision OCR (Page 1 & Page 2)"
                : "الفحص البصري المزدوج لخط اليد (Gemini Vision OCR)"}
            </span>
          </div>
          <h3 className="text-lg font-bold">
            {subject === "english"
              ? "تصحيح موضوع التعبير الإنجليزي المكتوب بخط اليد (الصفحة الأولى + الصفحة الثانية)"
              : "تصحيح موضوع التعبير المكتوب بخط اليد (الصفحة الأولى + الصفحة الثانية)"}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
            {subject === "english"
              ? "ارفع صورتي دفتر الإجابة لمبحث اللغة الإنجليزية ليقوم Gemini Vision بقراءة خط اليد وفحص العنوان (Capitalization)، المسافة البادئة (Indentation)، تقسيم الـ 4 فقرات، أدوات الربط، والقواعد والإملاء."
              : "ارفع صورة الصفحة الأولى من دفتر الإجابة وصورة الصفحة الثانية (تكملة الموضوع)، ليقوم المصحح الوزاري باستخراج النص وفحص العنوان، المسافة البادئة، تقسيم الفقرات، نظافة الورقة من التشطيب، وعدد الأسطر (≥ 18 سطراً)."}
          </p>
        </div>

        <button
          type="button"
          onClick={loadSampleHandwrittenPages}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow-md transition"
        >
          <Wand2 className="w-4 h-4" />
          <span>
            {subject === "english"
              ? "تجربة فورية بصورتي دفتر إجابة إنجليزي"
              : "تجربة فورية بصورتي دفتر إجابة نموذجي"}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileChange(e.dataTransfer.files?.[0], 1);
          }}
          className={`rounded-2xl border-2 border-dashed p-5 transition flex flex-col justify-between min-h-[310px] ${
            image1
              ? "border-emerald-500 bg-emerald-50/30"
              : "border-slate-300 hover:border-emerald-500 bg-white"
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                1
              </span>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  رفع الصورة الأولى (Page 1 — الصفحة الأولى من دفتر الإجابة)
                </h4>
                <span className="text-[11px] text-rose-600 font-semibold">
                  * إلزامية — تتضمن العنوان والمقدمة وبداية العرض
                </span>
              </div>
            </div>
            {image1 && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                جاهزة
              </span>
            )}
          </div>

          {image1 ? (
            <div className="space-y-3">
              <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-52 flex items-center justify-center">
                <img
                  src={image1}
                  alt="الصفحة الأولى"
                  className="max-h-full max-w-full object-contain"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewZoomUrl(image1)}
                    className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" />
                    تكبير
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImage1(null);
                      setImage1Name("");
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    حذف
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="truncate max-w-[220px] font-medium">{image1Name}</span>
                <button
                  type="button"
                  onClick={() => fileInput1Ref.current?.click()}
                  className="text-emerald-700 font-bold hover:underline"
                >
                  تغيير الصورة الأولى
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInput1Ref.current?.click()}
              className="flex-1 flex flex-col items-center justify-center text-center cursor-pointer py-8 px-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3 shadow-inner">
                <Upload className="w-7 h-7" />
              </div>
              <p className="font-bold text-slate-700 text-sm">
                اضغط لرفع صورة الصفحة الأولى أو اسحبها وأفلتها هنا
              </p>
              <p className="text-xs text-slate-500 mt-1">
                يدعم التقاط صورة مباشرة بالكاميرا أو رفع JPG / PNG واضحة الإضاءة
              </p>
            </div>
          )}

          <input
            ref={fileInput1Ref}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0], 1)}
          />
        </div>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFileChange(e.dataTransfer.files?.[0], 2);
          }}
          className={`rounded-2xl border-2 border-dashed p-5 transition flex flex-col justify-between min-h-[310px] ${
            image2
              ? "border-teal-500 bg-teal-50/30"
              : "border-slate-300 hover:border-teal-500 bg-white"
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-teal-600 text-white font-bold text-xs flex items-center justify-center">
                2
              </span>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  رفع الصورة الثانية (Page 2 — تكملة الموضوع)
                </h4>
                <span className="text-[11px] text-slate-500 font-medium">
                  اختياري — لدمج تكملة العرض والخاتمة في فحص واحد
                </span>
              </div>
            </div>
            {image2 && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 bg-teal-100 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                مرفقة
              </span>
            )}
          </div>

          {image2 ? (
            <div className="space-y-3">
              <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-900 h-52 flex items-center justify-center">
                <img
                  src={image2}
                  alt="الصفحة الثانية"
                  className="max-h-full max-w-full object-contain"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewZoomUrl(image2)}
                    className="px-3 py-1.5 rounded-lg bg-white text-slate-900 text-xs font-bold flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" />
                    تكبير
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImage2(null);
                      setImage2Name("");
                    }}
                    className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <Trash2 className="w-4 h-4" />
                    حذف
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="truncate max-w-[220px] font-medium">{image2Name}</span>
                <button
                  type="button"
                  onClick={() => fileInput2Ref.current?.click()}
                  className="text-teal-700 font-bold hover:underline"
                >
                  تغيير الصورة الثانية
                </button>
              </div>
            </div>
          ) : (
            <div
              onClick={() => fileInput2Ref.current?.click()}
              className="flex-1 flex flex-col items-center justify-center text-center cursor-pointer py-8 px-4"
            >
              <div className="w-14 h-14 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3 shadow-inner">
                <FileImage className="w-7 h-7" />
              </div>
              <p className="font-bold text-slate-700 text-sm">
                اضغط لرفع صورة الصفحة الثانية (تكملة الموضوع - اختياري)
              </p>
              <p className="text-xs text-slate-500 mt-1">
                تُرسل مع الصفحة الأولى في طلب واحد لقراءة الموضوع كاملاً بالترتيب
              </p>
            </div>
          )}

          <input
            ref={fileInput2Ref}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFileChange(e.target.files?.[0], 2)}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2.5 text-xs text-slate-600">
          <Info className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            يفحص المصحح البصري: العنوان في رأس الصفحة، المسافة البادئة، تقسيم الفقرات، المباعدة بين الكلمات، عدم وجود شطب عشوائي، وإجمالي الأسطر/الكلمات.
          </span>
        </div>

        <button
          type="button"
          disabled={!image1 || isEvaluating}
          onClick={handleEvaluateImages}
          className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-l from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 disabled:opacity-50 text-white font-bold text-sm shadow-md transition"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>جاري استخراج خط اليد والفحص الوزاري...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              <span>
                بدء الفحص الوزاري للصور ({image2 ? "صفحتان مدمجتان" : "صفحة واحدة"})
              </span>
            </>
          )}
        </button>
      </div>

      {evalResult && (
        <EvaluationReportView
          result={evalResult}
          subject={subject}
          apiKey={apiKey}
          isFromImages={true}
          onReEvaluate={handleEvaluateImages}
          onApplyModelToEditor={onApplyModelToEditor}
        />
      )}

      {previewZoomUrl && (
        <div
          onClick={() => setPreviewZoomUrl(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="relative max-w-3xl max-h-[90vh] bg-white p-2 rounded-2xl">
            <img
              src={previewZoomUrl}
              alt="معاينة مكبرة"
              className="max-h-[85vh] w-auto object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
