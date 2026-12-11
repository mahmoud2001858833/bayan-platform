import { NextRequest, NextResponse } from "next/server";
import { ARABIC_RULES_BRIEF } from "@/lib/writingRules";
import {
  AI_PROMPTS,
  ARTISTIC_IMAGERY_FORMULAS,
  FIRAS_MAJDI_STRATEGY,
  GRADE_11_RUBRIC_15,
  MINISTRY_PENALTIES,
  PHRASE_UPGRADES_TABLE,
  PUNCTUATION_AND_SPELLING_RULES,
  TAWJIHI_RUBRIC_30,
} from "@/data/ministryKnowledgeBase";
import {
  ENGLISH_AI_PROMPTS,
  ENGLISH_GOLDEN_LINKERS,
  ENGLISH_GRADE_11_RUBRIC_15,
  ENGLISH_MINISTRY_PENALTIES,
  ENGLISH_PHRASE_UPGRADES,
  ENGLISH_SPERS_STRATEGY,
  ENGLISH_TAWJIHI_RUBRIC_30,
} from "@/data/englishMinistryKnowledgeBase";
import { AIMessage, callGeminiAI } from "@/lib/aiClient";
import { bearerFrom, PlatformAiError } from "@/lib/platformAi";
import { EvaluationResult } from "@/lib/ministryAnalyzer";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const accessToken = bearerFrom(req);
  if (!accessToken) {
    return NextResponse.json(
      { error: "سجّل الدخول بحساب آفاق العلم لتستخدم بَيَان", code: "auth_required" },
      { status: 401 }
    );
  }
  try {
    const body = await req.json();
    const {
      messages = [],
      currentTopic = "",
      scale = "tawjihi_30",
      editorText = "",
      subject = "arabic",
      evaluationContext = null,
    }: {
      messages?: { role: "user" | "assistant"; content: string }[];
      currentTopic?: string;
      scale?: string;
      editorText?: string;
      subject?: "arabic" | "english";
      evaluationContext?: EvaluationResult | null;
    } = body;

    const lastUserMessage =
      [...messages].reverse().find((m) => m.role === "user")?.content || "";

    if (!lastUserMessage) {
      return NextResponse.json(
        { error: "يرجى إرسال سؤالك إلى المعلّم الذكي." },
        { status: 400 }
      );
    }

    const evalSummaryBlock = evaluationContext
      ? `
=== تقرير تقييم موضوع الطالب الذي تناقشه فيه الآن (أنت قرأت موضوعه وصححته بالكامل) ===
- عنوان الموضوع: «${evaluationContext.topicTitle}»
- نص الطالب الكامل الذي كتبه:
"""
${evaluationContext.extractedText}
"""
- العلامة التي حصل عليها الطالب: ${evaluationContext.totalEarned} من ${evaluationContext.totalMax}
  • الأفكار وترابط الموضوع: ${evaluationContext.ideasScore.earned}/${evaluationContext.ideasScore.max}
  • الأسلوب والبناء الفني: ${evaluationContext.stylesScore.earned}/${evaluationContext.stylesScore.max}
  • سلامة اللغة والإملاء والترقيم: ${evaluationContext.languageScore.earned}/${evaluationContext.languageScore.max}
- تحليل ترابط الموضوع والتعبير (Coherence):
  • درجة الترابط: ${evaluationContext.coherenceAnalysis?.score ?? 80}% (${evaluationContext.coherenceAnalysis?.verdict || ""})
  • ارتباط النص بالموضوع: ${evaluationContext.coherenceAnalysis?.topicConnection || ""}
  • تسلسل الجمل والفقرات: ${evaluationContext.coherenceAnalysis?.flowAndTransitions || ""}
- الأخطاء ونقاط الضعف المرصودة في نص الطالب:
${
  evaluationContext.diagnosticErrors?.length
    ? evaluationContext.diagnosticErrors
        .map(
          (e, i) =>
            `  ${i + 1}. في عبارة «${e.originalWord}» (${e.errorType}): ${e.reason} -> التصويب المقترح: «${e.eloquentCorrection}»`
        )
        .join("\n")
    : "  لا توجد أخطاء إملائية حادة، والملاحظات تتركز على تطوير عمق الطرح والترابط."
}
- نصائح التحسين المسجلة: ${(evaluationContext.improvementTips || []).join(" | ")}

مهمتك الآن كمصحح ومعلّم خبير: ناقش الطالب مباشرة في نصه هذا، واشرح له بدقة ولطف لماذا خُصمت منه أي علامة، وكيف يعالج نقاط الضعف في جُمله الفعلية، وأعطه بدائل وصياغات محسّنة مقتبسة من موضوعه نفسه دون فرض قوالب جامدة.`
      : "";

    let systemPrompt = "";

    if (subject === "english") {
      systemPrompt = `${ENGLISH_AI_PROMPTS.chatCoachSystemPrompt}
${evalSummaryBlock}

=== سياق الطالب الحالي في قسم اللغة الإنجليزية (English Free Writing) ===
- الموضوع الحالي (Current Topic): "${currentTopic || "General English Essay"}"
- سلم التصحيح المختار: ${
        scale === "grade11_15"
          ? "معيار الصف الحادي عشر (High Note - 15 Marks)"
          : "معيار التوجيهي (Action Pack / Tawjihi - 30 Marks)"
      }
${
  !evaluationContext && editorText && editorText.trim().length > 5
    ? `- النص المكتوب حالياً في محرر الطالب الإنجليزي:\n"""\n${editorText.slice(0, 1500)}\n"""`
    : ""
}

=== إرشادات إثرائية اختيارية (غير إجبارية) ===
- أدوات الربط الأكاديمية (Cohesive Devices): ${ENGLISH_GOLDEN_LINKERS.map((g) => `${g.arabicTitle}: ${g.connectors.join(" | ")}`).join(" // ")}
- ترفيع العبارات إلى B2/C1: ${ENGLISH_PHRASE_UPGRADES.slice(0, 5).map((u) => `"${u.basicPhrase}" -> "${u.advancedC1Upgrade}"`).join(" | ")}

اشرح للطالب باللغة العربية الواضحة مع تقديم الأمثلة والتصويبات باللغة الإنجليزية الأكاديمية السليمة.`;
    } else {
      systemPrompt = `${AI_PROMPTS.chatCoachSystemPrompt}
${evalSummaryBlock}

=== سياق الطالب الحالي في المنصة ===
- الموضوع الذي يتدرب عليه الطالب حالياً: "${currentTopic || "غير محدد بعد"}"
- سلم التصحيح المختار: ${
        scale === "grade11_15"
          ? "معيار الصف الحادي عشر (من 15 علامة)"
          : "معيار الثانوية العامة التوجيهي (من 30 علامة)"
      }
${
  !evaluationContext && editorText && editorText.trim().length > 5
    ? `- النص المكتوب حالياً في محرر الطالب:\n"""\n${editorText.slice(0, 1500)}\n"""`
    : ""
}

ملاحظة مهمة: لا تفرض على الطالب قوالب جامدة أو شواهد إجبارية أو استراتيجية فراس مجدي بشكل إجباري، بل ساعده على تقوية ترابط أفكاره مع عنوان الموضوع وجمال أسلوبه وسلامة لغته بمرونة.
${ARABIC_RULES_BRIEF}
- إذا عرضت خطأً للطالب فاكتب الصورة الخاطئة ثم الصواب بوضوح: «الخطأ ← الصواب»، واذكر القاعدة باسمها.
أجب الطالب بلغة عربية فصيحة مشجعة ومنظمة بالنقاط والعناوين.`;
    }

    const aiMessages: AIMessage[] = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const aiResult = await callGeminiAI({
      systemInstruction: systemPrompt,
      messages: aiMessages,
      maxTokens: 1100,
      temperature: 0.45,
      accessToken,
    });

    return NextResponse.json({
      reply: aiResult.text,
      source: "gemini-ai",
      model: aiResult.model,
      provider: aiResult.provider,
    });
  } catch (error: unknown) {
    console.error("Error in /api/chat:", error);
    if (error instanceof PlatformAiError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "حدث خطأ أثناء الاتصال بالمعلم الذكي.",
      },
      { status: 500 }
    );
  }
}
