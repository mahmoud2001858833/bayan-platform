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
import { bearerFrom, PlatformAiError } from "@/lib/platformAi";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const accessToken = bearerFrom(req);
  if (!accessToken) {
    return NextResponse.json(
      { error: "سجّل الدخول بحساب ذروة العلم لتستخدم بَيَان", code: "auth_required" },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const {
      text = "",
      topicTitle = "أهمية الاعتدال في الإنفاق من غير إسراف أو بخل",
      scale = "tawjihi_30",
      genre = "essay",
      subject = "arabic",
    }: {
      text?: string;
      topicTitle?: string;
      scale?: GradingScale;
      genre?: ArtGenre | EnglishArtGenre;
      subject?: "arabic" | "english";
    } = body;

    if (!text || text.trim().length < 5) {
      return NextResponse.json(
        { error: "يرجى كتابة نص الموضوع أولاً قبل بدء التصحيح." },
        { status: 400 }
      );
    }

    const isEnglish = subject === "english";
    const maxTotal = scale === "grade11_15" ? 15 : 30;
    const maxIdeas = scale === "grade11_15" ? 6 : 10;
    const maxStyles = scale === "grade11_15" ? (isEnglish ? 5 : 6) : 10;
    const maxLang = scale === "grade11_15" ? (isEnglish ? 4 : 3) : 10;

    try {
      const systemInstruction = isEnglish
        ? `أنت مصحح خبير ومنصف للكتابة الإنجليزية (English Writing Examiner) وفق معايير وزارة التربية والتعليم الأردنية (High Note & Tawjihi Action Pack).
قواعد التصحيح الأساسية:
1. لا تشترط قوالب جامدة أو حفظية؛ قيّم النص بمرونة وإنصاف حسب جودة الفكرة وأسلوب الطالب الخاص.
2. ركّز بعمق على «ترابط الموضوع والتعبير (Coherence & Topic Relevance)»: هل أفكار الطالب مرتبطة فعلاً بعنوان الموضوع المطلوب؟ وهل الجمل والفقرات متسلسلة ومترابطة منطقياً؟
3. لا تستخدم علامة التنصيص المزدوجة " داخل النصوص العربية أو الإنجليزية في قيم JSON واستخدم « » بدلاً منها.`
        : `أنت مصحح خبير ومنصف للتعبير العربي في وزارة التربية والتعليم الأردنية.
قواعد التصحيح الأساسية (مهم جداً):
1. لا تجعل الشواهد القرآنية/الشعرية أو استراتيجية «فراس مجدي» أو ربط الخاتمة بالوطن أو الأساليب الإنشائية شروطاً إجبارية تعسفية! هي وسائل إثرائية اختيارية فقط، وإذا كتب الطالب نصاً جميلاً ومترابطاً بأسلوبه الخاص دون شاهد أو دون قوالب جاهزة فأعطه حقه الكامل من العلامة دون خصم تعسفي.
2. ركّز بعمق على «ترابط الموضوع والتعبير (Coherence & Topic Relevance)»: هل النص يعالج عنوان الموضوع المطلوب بعمق أم يخرج عنه؟ وهل الأفكار والجمل والفقرات مترابطة ومنسجمة مع بعضها؟
3. داخل قيم JSON لا تستخدم علامة التنصيص المزدوجة " بل استخدم الأقواس « ».`;

      const prompt = isEnglish
        ? `أعد تصحيح وتقييم موضوع التعبير الإنجليزي التالي من جديد بدقة وإنصاف (تقييم رقم ${Date.now()}):
عنوان الموضوع المطلوب (Topic): «${topicTitle}»
السلم: من ${maxTotal} علامة (الأفكار والترابط: ${maxIdeas}، التنظيم والأسلوب: ${maxStyles}، اللغة والقواعد: ${maxLang})
الفن الكتابي: ${genre}

نص الطالب:
"""
${text}
"""

أرجع JSON صالحاً فقط يطابق الهيكل التالي:
{
  "totalEarned": number,
  "cefrLevel": "A2 | B1 | B2 | C1",
  "ideasScore": { "earned": number, "max": ${maxIdeas} },
  "stylesScore": { "earned": number, "max": ${maxStyles} },
  "languageScore": { "earned": number, "max": ${maxLang} },
  "coherenceAnalysis": {
    "score": number,
    "verdict": "تقييم موجز لمستوى ترابط الموضوع والتعبير",
    "topicConnection": "تحليل مدى ارتباط نص الطالب بعنوان الموضوع وفكرته",
    "flowAndTransitions": "تحليل تسلسل الفقرات وترابط الجمل مع بعضها",
    "suggestionToImproveFlow": "نصيحة عملية لزيادة تماسك النص وترابطه"
  },
  "penaltiesApplied": [{ "rule": "string", "deduction": number, "reason": "string" }],
  "criteriaBreakdown": [
    {
      "category": "Content, Relevance & Coherence (${maxIdeas} Marks)",
      "earned": number,
      "max": ${maxIdeas},
      "indicators": [
        { "name": "ارتباط الأفكار بعنوان الموضوع ومعالجة فكرته المحورية", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "ترابط الأفكار وتسلسلها المنطقي بين الفقرات والجمل", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "Organization, Cohesion & Style (${maxStyles} Marks)",
      "earned": number,
      "max": ${maxStyles},
      "indicators": [
        { "name": "تنظيم الفقرات وانسيابية الانتقال بين الجمل", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "جودة الصياغة وتنوع المفردات وأدوات الربط", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "Grammar, Vocabulary & Mechanics (${maxLang} Marks)",
      "earned": number,
      "max": ${maxLang},
      "indicators": [
        { "name": "سلامة القواعد وتراكيب الجمل", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "سلامة الإملاء وعلامات الترقيم", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    }
  ],
  "diagnosticErrors": [
    { "originalWord": "الكلمة أو الجملة في نص الطالب", "errorType": "إملائي | نحوي وتركيبي | أسلوبي وبلاغي | ترقيم وشكل | ترابط ومعنى", "reason": "السبب بالعربية", "eloquentCorrection": "التصويب الإنجليزي الأفضل" }
  ],
  "vocabularyUpgrades": [
    { "basicWord": "كلمة عادية من نص الطالب", "betterAlternatives": ["بديل C1 أول", "بديل C1 ثان"], "reasonOrContext": "سبب الترقية بالعربية" }
  ],
  "strengths": ["نقطة قوة 1", "نقطة قوة 2"],
  "improvementTips": ["نصيحة تطوير 1", "نصيحة تطوير 2"]
}`
        : `أعد تصحيح وتقييم موضوع التعبير العربي التالي من جديد بدقة وإنصاف ومرونة (تقييم رقم ${Date.now()}):
عنوان الموضوع المطلوب: «${topicTitle}»
السلم: من ${maxTotal} علامة (الأفكار والترابط: ${maxIdeas}، الأسلوب والبناء: ${maxStyles}، اللغة والإملاء: ${maxLang})
الفن التعبيري: ${genre}

نص الطالب:
"""
${text}
"""

تذكير مهم: لا تجعل الشواهد أو استراتيجية فراس مجدي أو ربط الخاتمة بالوطن إجبارية! قيّم النص حسب قوة أفكاره وترابطها مع العنوان وجمال أسلوبه وسلامة لغته.
أرجع JSON صالحاً فقط يطابق الهيكل التالي:
{
  "totalEarned": number,
  "masteryBand": "وصف موجز للمستوى الأدبي واللغوي للطالب",
  "ideasScore": { "earned": number, "max": ${maxIdeas} },
  "stylesScore": { "earned": number, "max": ${maxStyles} },
  "languageScore": { "earned": number, "max": ${maxLang} },
  "coherenceAnalysis": {
    "score": number,
    "verdict": "تقييم واضح لمستوى ترابط الموضوع والتعبير (من 100%)",
    "topicConnection": "تحليل دقيق لمدى ارتباط نص الطالب بعنوان الموضوع وفكرته المحورية",
    "flowAndTransitions": "تحليل تسلسل الأفكار وتماسك الجمل والفقرات مع بعضها",
    "suggestionToImproveFlow": "نصيحة عملية محددة لتقوية ترابط النص"
  },
  "penaltiesApplied": [{ "rule": "string", "deduction": number, "reason": "string" }],
  "criteriaBreakdown": [
    {
      "category": "ف: الأفكار وترابط الموضوع (${maxIdeas} علامات)",
      "earned": number,
      "max": ${maxIdeas},
      "indicators": [
        { "name": "ارتباط الأفكار بعنوان الموضوع ومعالجة فكرته المحورية", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "الترابط المنطقي وتسلسل الأفكار والانتقال السلس بين الجمل", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "عمق الطرح ووضوح الفكرة والإقناع", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "س: الأسلوب والبناء الفني (${maxStyles} علامات)",
      "earned": number,
      "max": ${maxStyles},
      "indicators": [
        { "name": "تنظيم النص وتناسق الفقرات (مقدمة، عرض، خاتمة)", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "جمال الصياغة وقوة التراكيب والتعبير الأدبي", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "انسيابية العبارة وحسن الربط بين الجمل", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    },
    {
      "category": "ل: سلامة اللغة والإملاء والترقيم (${maxLang} علامات)",
      "earned": number,
      "max": ${maxLang},
      "indicators": [
        { "name": "سلامة الإملاء ورسم الكلمات والهمزات", "earned": number, "max": number, "passed": boolean, "feedback": "string" },
        { "name": "السلامة النحوية والتركيبية وعلامات الترقيم", "earned": number, "max": number, "passed": boolean, "feedback": "string" }
      ]
    }
  ],
  "diagnosticErrors": [
    { "originalWord": "الكلمة أو العبارة في نص الطالب", "errorType": "إملائي | نحوي وتركيبي | أسلوبي وبلاغي | ترقيم وشكل | ترابط ومعنى", "reason": "السبب والتوضيح", "eloquentCorrection": "التصويب الأفضل" }
  ],
  "strengths": ["نقطة قوة 1", "نقطة قوة 2"],
  "improvementTips": ["نصيحة تطوير 1", "نصيحة تطوير 2"]
}`;

      const aiRes = await callGeminiAI({
        systemInstruction,
        userPrompt: prompt,
        jsonMode: true,
        maxTokens: 1250,
        temperature: 0.35,
        accessToken,
      });

      const parsed = parseResilientJson<Partial<EvaluationResult>>(aiRes.text);
      const localFallback = isEnglish
        ? evaluateEnglishSubmissionLocally({
            text,
            topicTitle,
            scale: scale as EnglishGradingScale,
            genre: genre as EnglishArtGenre,
          })
        : evaluateSubmissionLocally({
            text,
            topicTitle,
            scale,
            genre: genre as ArtGenre,
          });

      const result: EvaluationResult = {
        scale,
        genre: localFallback.genre,
        topicTitle,
        extractedText: text,
        totalEarned: Number(parsed.totalEarned ?? localFallback.totalEarned),
        totalMax: maxTotal,
        ideasScore: parsed.ideasScore || localFallback.ideasScore,
        stylesScore: parsed.stylesScore || localFallback.stylesScore,
        languageScore: parsed.languageScore || localFallback.languageScore,
        coherenceAnalysis:
          parsed.coherenceAnalysis || localFallback.coherenceAnalysis,
        cefrLevel: parsed.cefrLevel || localFallback.cefrLevel,
        masteryBand: parsed.masteryBand || localFallback.masteryBand,
        vocabularyUpgrades:
          parsed.vocabularyUpgrades && parsed.vocabularyUpgrades.length > 0
            ? parsed.vocabularyUpgrades
            : localFallback.vocabularyUpgrades,
        paragraphByParagraph:
          parsed.paragraphByParagraph && parsed.paragraphByParagraph.length > 0
            ? parsed.paragraphByParagraph
            : localFallback.paragraphByParagraph,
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
      if (aiErr instanceof PlatformAiError && (aiErr.status === 401 || aiErr.status === 429)) {
        return NextResponse.json({ error: aiErr.message, code: aiErr.code }, { status: aiErr.status });
      }
      console.error("AI text grading fallback:", aiErr);
      const localEval = isEnglish
        ? evaluateEnglishSubmissionLocally({
            text,
            topicTitle,
            scale: scale as EnglishGradingScale,
            genre: genre as EnglishArtGenre,
          })
        : evaluateSubmissionLocally({
            text,
            topicTitle,
            scale,
            genre: genre as ArtGenre,
          });
      return NextResponse.json(localEval, {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    }
  } catch (error) {
    console.error("Error in /api/evaluate-text:", error);
    if (error instanceof PlatformAiError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json(
      { error: "حدث خطأ أثناء تصحيح النص." },
      { status: 500 }
    );
  }
}
