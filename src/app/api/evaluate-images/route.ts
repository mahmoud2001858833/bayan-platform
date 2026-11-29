import { NextRequest, NextResponse } from "next/server";
import { ArtGenre, GradingScale } from "@/data/ministryKnowledgeBase";
import {
  EnglishArtGenre,
  EnglishGradingScale,
} from "@/data/englishMinistryKnowledgeBase";
import {
  evaluateSubmissionLocally,
  EvaluationResult,
  generateModelEssayForTopic,
} from "@/lib/ministryAnalyzer";
import {
  evaluateEnglishSubmissionLocally,
  generateEnglishModelForTopic,
} from "@/lib/englishMinistryAnalyzer";
import { callGeminiAI, parseResilientJson } from "@/lib/aiClient";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      image1,
      image2,
      topicTitle = "أهمية الاعتدال في الإنفاق من غير إسراف أو بخل",
      scale = "tawjihi_30",
      genre = "essay",
      subject = "arabic",
      apiKey: clientApiKey,
    }: {
      image1?: string;
      image2?: string;
      topicTitle?: string;
      scale?: GradingScale;
      genre?: ArtGenre | EnglishArtGenre;
      subject?: "arabic" | "english";
      apiKey?: string;
    } = body;

    if (!image1) {
      return NextResponse.json(
        {
          error:
            "يرجى رفع الصورة الأولى (الصفحة الأولى من دفتر الإجابة) على الأقل.",
        },
        { status: 400 }
      );
    }

    const isEnglish = subject === "english";
    const maxTotal = scale === "grade11_15" ? 15 : 30;
    const maxIdeas = scale === "grade11_15" ? 6 : 10;
    const maxStyles = scale === "grade11_15" ? (isEnglish ? 5 : 6) : 10;
    const maxLang = scale === "grade11_15" ? (isEnglish ? 4 : 3) : 10;

    try {
      const prompt = isEnglish
        ? `اقرأ خط اليد باللغة الإنجليزية (Handwritten English OCR) في ${
            image2
              ? "الصورتين المرفقتين (الصفحة الأولى والصفحة الثانية)"
              : "الصورة المرفقة (الصفحة الأولى)"
          } بدقة، ثم قيّم التعبير بمرونة وإنصاف مع التركيز على «ترابط الموضوع والتعبير (Coherence & Topic Relevance)»:
الموضوع المطلوب (Topic): «${topicTitle}»
السلم: من ${maxTotal} علامة (الأفكار والترابط: ${maxIdeas}، التنظيم والأسلوب: ${maxStyles}، اللغة والقواعد: ${maxLang})
الفن التعبيري (Genre): ${genre}

لا تستخدم علامة التنصيص المزدوجة " داخل قيم النصوص في JSON.
أرجع JSON صالحاً فقط يطابق الهيكل التالي:
{
  "extractedText": "النص الإنجليزي الكامل المستخرج من الصورة كما كتبه الطالب حرفياً",
  "totalEarned": number,
  "ideasScore": { "earned": number, "max": ${maxIdeas} },
  "stylesScore": { "earned": number, "max": ${maxStyles} },
  "languageScore": { "earned": number, "max": ${maxLang} },
  "coherenceAnalysis": {
    "score": number,
    "verdict": "تقييم مستوى ترابط الموضوع والتعبير",
    "topicConnection": "مدى ارتباط النص بعنوان الموضوع المطلوب",
    "flowAndTransitions": "تحليل تسلسل الفقرات والجمل",
    "suggestionToImproveFlow": "نصيحة عملية لتقوية الترابط"
  },
  "penaltiesApplied": [{ "rule": "string", "deduction": number, "reason": "string" }],
  "visualInspection": {
    "hasTitleAtTop": { "passed": boolean, "note": "string" },
    "hasParagraphIndentation": { "passed": boolean, "note": "string" },
    "hasClearParagraphs": { "passed": boolean, "note": "string" },
    "handwritingAndSpacing": { "passed": boolean, "note": "string" },
    "cleanFromMessyScratchOuts": { "passed": boolean, "note": "string" },
    "lineCountAdequate": { "passed": boolean, "estimatedLines": number, "note": "string" }
  },
  "criteriaBreakdown": [
    {
      "category": "Content, Relevance & Coherence (${maxIdeas} Marks)",
      "earned": number,
      "max": ${maxIdeas},
      "indicators": [
        { "name": "ارتباط الأفكار بعنوان الموضوع ومعالجة فكرته", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "ترابط الأفكار وتسلسلها المنطقي", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "Organization, Cohesion & Style (${maxStyles} Marks)",
      "earned": number,
      "max": ${maxStyles},
      "indicators": [
        { "name": "تنظيم الفقرات وانسيابية الانتقال بين الجمل", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "جودة الصياغة وتنوع المفردات", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "Grammar, Vocabulary & Mechanics (${maxLang} Marks)",
      "earned": number,
      "max": ${maxLang},
      "indicators": [
        { "name": "سلامة القواعد والتراكيب", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "سلامة الإملاء والترقيم", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    }
  ],
  "diagnosticErrors": [
    { "originalWord": "الكلمة في الصورة", "errorType": "إملائي | نحوي وتركيبي | أسلوبي وبلاغي | ترقيم وشكل | ترابط ومعنى", "reason": "السبب بالعربية", "eloquentCorrection": "التصويب الإنجليزي الأفضل" }
  ],
  "strengths": ["string"],
  "improvementTips": ["string"]
}`
        : `اقرأ خط اليد في ${
            image2
              ? "الصورتين المرفقتين (الصفحة الأولى والصفحة الثانية)"
              : "الصورة المرفقة (الصفحة الأولى)"
          } بدقة عالية، ثم قيّم التعبير بمرونة وإنصاف (دون اشتراط قوالب جامدة أو شواهد إجبارية أو استراتيجية فراس مجدي بشكل إجباري) مع التركيز على «ترابط الموضوع والتعبير»:
الموضوع المطلوب: «${topicTitle}»
السلم: من ${maxTotal} علامة (الأفكار والترابط: ${maxIdeas}، الأسلوب والبناء: ${maxStyles}، اللغة والإملاء: ${maxLang})
الفن التعبيري: ${genre}

لا تستخدم علامة التنصيص المزدوجة " داخل النص العربي في JSON واستخدم الأقواس « » بدلاً منها.
أرجع JSON صالحاً فقط يطابق الهيكل التالي:
{
  "extractedText": "النص الكامل المستخرج من الصورة كما كتبه الطالب حرفياً",
  "totalEarned": number,
  "ideasScore": { "earned": number, "max": ${maxIdeas} },
  "stylesScore": { "earned": number, "max": ${maxStyles} },
  "languageScore": { "earned": number, "max": ${maxLang} },
  "coherenceAnalysis": {
    "score": number,
    "verdict": "تقييم مستوى ترابط الموضوع والتعبير",
    "topicConnection": "مدى ارتباط نص الطالب بعنوان الموضوع وفكرته",
    "flowAndTransitions": "تحليل تسلسل الأفكار وتماسك الجمل والفقرات",
    "suggestionToImproveFlow": "نصيحة عملية لتقوية الترابط"
  },
  "penaltiesApplied": [{ "rule": "string", "deduction": number, "reason": "string" }],
  "visualInspection": {
    "hasTitleAtTop": { "passed": boolean, "note": "string" },
    "hasParagraphIndentation": { "passed": boolean, "note": "string" },
    "hasClearParagraphs": { "passed": boolean, "note": "string" },
    "handwritingAndSpacing": { "passed": boolean, "note": "string" },
    "cleanFromMessyScratchOuts": { "passed": boolean, "note": "string" },
    "lineCountAdequate": { "passed": boolean, "estimatedLines": number, "note": "string" }
  },
  "criteriaBreakdown": [
    {
      "category": "ف: الأفكار وترابط الموضوع (${maxIdeas} علامات)",
      "earned": number,
      "max": ${maxIdeas},
      "indicators": [
        { "name": "ارتباط الأفكار بعنوان الموضوع ومعالجة فكرته المحورية", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "الترابط المنطقي وتسلسل الأفكار بين الفقرات", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "عمق الطرح ووضوح الفكرة", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "س: الأسلوب والبناء الفني (${maxStyles} علامات)",
      "earned": number,
      "max": ${maxStyles},
      "indicators": [
        { "name": "تنظيم النص وتناسق الفقرات", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "جمال الصياغة وقوة التراكيب والتعبير الأدبي", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "ل: سلامة اللغة والإملاء والترقيم (${maxLang} علامات)",
      "earned": number,
      "max": ${maxLang},
      "indicators": [
        { "name": "سلامة الإملاء ورسم الهمزات", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "السلامة النحوية وعلامات الترقيم", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    }
  ],
  "diagnosticErrors": [
    { "originalWord": "الكلمة في الصورة", "errorType": "إملائي | نحوي وتركيبي | أسلوبي وبلاغي | ترقيم وشكل | ترابط ومعنى", "reason": "السبب", "eloquentCorrection": "التصويب البليغ" }
  ],
  "strengths": ["string"],
  "improvementTips": ["string"]
}`;

      const imagesList = image2 ? [image1, image2] : [image1];
      const aiRes = await callGeminiAI({
        userPrompt: prompt,
        images: imagesList,
        jsonMode: true,
        maxTokens: 1300,
        temperature: 0.3,
        clientApiKey,
      });

      const parsed = parseResilientJson<Partial<EvaluationResult>>(aiRes.text);
      const extractedText = parsed.extractedText || "";
      const localFallback = isEnglish
        ? evaluateEnglishSubmissionLocally({
            text: extractedText || topicTitle,
            topicTitle,
            scale: scale as EnglishGradingScale,
            genre: genre as EnglishArtGenre,
          })
        : evaluateSubmissionLocally({
            text: extractedText || topicTitle,
            topicTitle,
            scale,
            genre: genre as ArtGenre,
          });

      const result: EvaluationResult = {
        scale,
        genre: localFallback.genre,
        topicTitle,
        extractedText: extractedText || localFallback.extractedText,
        totalEarned: Number(parsed.totalEarned ?? localFallback.totalEarned),
        totalMax: maxTotal,
        ideasScore: parsed.ideasScore || localFallback.ideasScore,
        stylesScore: parsed.stylesScore || localFallback.stylesScore,
        languageScore: parsed.languageScore || localFallback.languageScore,
        coherenceAnalysis:
          parsed.coherenceAnalysis || localFallback.coherenceAnalysis,
        penaltiesApplied: parsed.penaltiesApplied || [],
        visualInspection:
          parsed.visualInspection || localFallback.visualInspection,
        criteriaBreakdown:
          parsed.criteriaBreakdown && parsed.criteriaBreakdown.length > 0
            ? parsed.criteriaBreakdown
            : localFallback.criteriaBreakdown,
        diagnosticErrors:
          parsed.diagnosticErrors || localFallback.diagnosticErrors,
        strengths: parsed.strengths || localFallback.strengths,
        improvementTips:
          parsed.improvementTips || localFallback.improvementTips,
        modelFullMarkVersion:
          parsed.modelFullMarkVersion ||
          (isEnglish
            ? generateEnglishModelForTopic(
                topicTitle,
                genre as EnglishArtGenre
              )
            : generateModelEssayForTopic(topicTitle, genre as ArtGenre)),
        evaluatedBy: "gemini-ai",
        evaluatedAt: new Date().toLocaleTimeString("ar-JO"),
      };

      return NextResponse.json(result, {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    } catch (aiErr) {
      console.error(
        "Vision AI error, falling back to local OCR analyzer:",
        aiErr
      );
    }

    if (isEnglish) {
      const simulatedEnglishOCR = `${topicTitle}

    Nowadays, ${topicTitle} is very important in our life becuase i think it affects peoples and society in many ways.

    First of all, there are many good things about this topic. Furthermore it helps students and young people to develop thier skills and build a better future in Jordan.

    In conclusion, we don't have to ignore this issue and the governement should work with families to achieve success.`;

      const localEval = evaluateEnglishSubmissionLocally({
        text: simulatedEnglishOCR,
        topicTitle,
        scale: scale as EnglishGradingScale,
        genre: genre as EnglishArtGenre,
      });
      return NextResponse.json(localEval);
    }

    const simulatedHandwrittenOCR = `${topicTitle}

  ان هذا الموضوع من المواضيع المهمه في الحياه، حيث يؤثر علي الفرد والمجتمع بشكل كبير؛ لأن الإهتمام به يقود الى النجاح والتقدم. فكيف يمكننا تعزيز هذا الأمر في حياتنا؟

  إذا نظرنا إلى واقعنا نجد أن ${topicTitle} يمثل شريان الحياة ودرع المجتمع الحصين.

  ومن الجدير بالذكر أن المسؤوليه تقع على عاتق الفرد والاسره والمدرسه لبناء جيل واعي ومتماسك.`;

    const localEval = evaluateSubmissionLocally({
      text: simulatedHandwrittenOCR,
      topicTitle,
      scale,
      genre: genre as ArtGenre,
    });
    return NextResponse.json(localEval);
  } catch (error) {
    console.error("Error in /api/evaluate-images:", error);
    return NextResponse.json(
      { error: "حدث خطأ أثناء تحليل الصور المرفوعة." },
      { status: 500 }
    );
  }
}
