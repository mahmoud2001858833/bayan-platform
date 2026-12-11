import { NextRequest, NextResponse } from "next/server";
import { ARABIC_RULES_BRIEF, polishGenerated } from "@/lib/writingRules";
import { callGeminiAI } from "@/lib/aiClient";
import { bearerFrom, PlatformAiError } from "@/lib/platformAi";
import { AI_PROMPTS } from "@/data/ministryKnowledgeBase";
import { ENGLISH_AI_PROMPTS } from "@/data/englishMinistryKnowledgeBase";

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
      action,
      topicTitle = "أهمية الاعتدال في الإنفاق",
      genre = "essay",
      essaySubType = "for_against",
      scale = "tawjihi_30",
      currentText = "",
      ideaInput = "",
      subject = "arabic",
    }: {
      action:
        | "generate_intro"
        | "generate_body1_witness"
        | "generate_body2_firas"
        | "generate_conclusion"
        | "elevate_current_text"
        | "fix_grammar_keep_voice"
        | "smart_continue_writing"
        | "translate_and_upgrade_idea"
        | "generate_topic_vocab_pack"
        | "generate_full_model"
        | "generate_firas_map";
      topicTitle?: string;
      genre?: string;
      essaySubType?: string;
      scale?: string;
      currentText?: string;
      ideaInput?: string;
      subject?: "arabic" | "english";
    } = body;

    let userPrompt = "";

    if (subject === "english") {
      switch (action) {
        case "generate_intro":
          userPrompt = `Write a high-scoring Jordanian Ministry (Tawjihi / Grade 11 High Note) English introductory paragraph (3-4 lines, starting with a 4-space indentation) on the topic: "${topicTitle}" (Genre: ${genre}, Essay type: ${essaySubType}).
Include:
1. A strong academic hook (e.g., It is widely acknowledged that... / Over the past decade,...).
2. Paraphrasing the topic with B2/C1 vocabulary.
3. A clear thesis statement suited to (${essaySubType}).
Return ONLY the English paragraph text ready to insert into the editor.`;
          break;

        case "generate_body1_witness":
          userPrompt = `Write Body Paragraph 1 (5-6 lines, starting with a 4-space indentation) in academic B2/C1 English for the topic: "${topicTitle}" (Essay focus: ${essaySubType}).
Follow the PEEL method:
1. Clear Topic Sentence starting with a linker (First and foremost, / On the one hand, / One of the primary causes is...).
2. Deep explanation of main arguments.
3. A concrete real-life example (For instance, / In particular,).
Return ONLY the English paragraph text.`;
          break;

        case "generate_body2_firas":
          userPrompt = `Write Body Paragraph 2 (5-6 lines, starting with a 4-space indentation) in academic B2/C1 English for the topic: "${topicTitle}" (Essay focus: ${essaySubType}).
Use cohesive devices like (Furthermore, / On the other hand, / Nevertheless, / Consequently,) and include at least one Passive Voice or Conditional structure.
Return ONLY the English paragraph text.`;
          break;

        case "generate_conclusion":
          userPrompt = `Write a strong concluding paragraph (3-4 lines, starting with a 4-space indentation) in academic B2/C1 English for the topic: "${topicTitle}".
Start with (In conclusion, taking everything into account, / All things considered,) state a clear personal opinion or recommendation, and end smoothly.
Return ONLY the English paragraph text.`;
          break;

        case "smart_continue_writing":
          userPrompt = `The student is writing an English ${genre} on "${topicTitle}". Here is what they wrote so far:
"""
${currentText || topicTitle}
"""
Write ONLY the next 2 to 3 cohesive, natural B2/C1 English sentences that smoothly continue their exact train of thought and connect logically to their last sentence. Return ONLY those 2-3 English sentences without repeating their text.`;
          break;

        case "fix_grammar_keep_voice":
          userPrompt = `Here is a student's English draft on "${topicTitle}":
"""
${currentText || topicTitle}
"""
Proofread and fix ONLY grammar, verb tense, subject-verb agreement, prepositions, spelling, capitalization, contractions, and punctuation errors while keeping 95% of the student's original words, ideas, and personal voice intact.
Return ONLY the corrected English text.`;
          break;

        case "translate_and_upgrade_idea":
          userPrompt = `A Jordanian Tawjihi/Grade 11 student wants to express the following idea (written in Arabic or simple English) inside an English composition about "${topicTitle}":
Idea: "${ideaInput}"

Provide 3 graded English sentences ready to copy into an essay, formatted clearly as:
1) [B1 - Clear & Simple]: (English sentence)
2) [B2 - Solid Ministry Level]: (English sentence with a cohesive linker)
3) [C1 - Full-Mark Distinction]: (Advanced academic English sentence with C1 collocations/passive or inversion)
4) [أهم المفردات الموظفة]: (2-3 key English phrases with brief Arabic meaning).`;
          break;

        case "generate_topic_vocab_pack":
          userPrompt = `Create a compact Jordanian Ministry English Writing Toolkit for the topic: "${topicTitle}" in valid JSON format ONLY:
{
  "arabicTitle": "ترجمة دقيقة لعنوان الموضوع بالعربية",
  "goldenHook": "One impressive B2/C1 opening hook sentence in English",
  "keyVocabulary": ["collocation 1", "collocation 2", "collocation 3", "collocation 4", "collocation 5", "collocation 6"],
  "proIdea": "One strong supporting argument sentence in English",
  "conOrSolutionIdea": "One balanced counter-argument or practical solution sentence in English"
}`;
          break;

        case "elevate_current_text":
          userPrompt = `Here is a student's English draft on the topic "${topicTitle}":
"""
${currentText || topicTitle}
"""
Rewrite and elevate this English composition to achieve a Full Mark (${
            scale === "grade11_15" ? "15/15" : "30/30"
          }) in the Jordanian Ministry exam:
- Fix all grammar, tense, subject-verb agreement, spelling, and punctuation errors.
- Organize into clear indented paragraphs appropriate for (${genre}) with a Title at the top.
- Upgrade basic A2 words to B2/C1 academic vocabulary and add cohesive linkers (Furthermore, However, Consequently, In conclusion).
Return ONLY the full revised English text.`;
          break;

        case "generate_full_model":
          userPrompt = `Write a complete Full-Mark (${
            scale === "grade11_15" ? "15/15" : "30/30"
          }) Jordanian Ministry English composition on the topic: "${topicTitle}".
Required genre: (${
            genre === "letter"
              ? "Formal/Informal Letter with proper salutation and sign-off"
              : genre === "report"
              ? "Formal Report with subheadings: Introduction, Current Findings, Recommendations, Conclusion"
              : genre === "article"
              ? "Engaging Magazine Article with a catchy title and rhetorical questions"
              : `4-Paragraph Academic Essay (${essaySubType}) of 150-180 words`
          }).
Include the Title on the first line, 4-space indentation for each paragraph, rich B2/C1 vocabulary, cohesive devices, and advanced grammar structures.
Return ONLY the complete English text.`;
          break;

        case "generate_firas_map":
        default:
          userPrompt = `Generate a comprehensive bilingual (English + Arabic explanation) SPERS & PEEL Idea Map for the English topic: "${topicTitle}" including:
1. Five ready-to-use B2/C1 English sentences covering: Individual, Family & Schools, Society & Economy, Government & Laws, and Media (with Arabic translation).
2. Five golden B2/C1 collocations/idioms for this topic.
3. A strong Opening Hook and Concluding Recommendation.`;
          break;
      }

      const aiRes = await callGeminiAI({
        systemInstruction: ENGLISH_AI_PROMPTS.chatCoachSystemPrompt,
        userPrompt,
        jsonMode: action === "generate_topic_vocab_pack",
        maxTokens: 1500,
        temperature: 0.4,
        accessToken,
      });

      const out = aiRes.text.trim();
      return NextResponse.json({
        result: action === "generate_topic_vocab_pack" ? out : polishGenerated(out, "english"),
        model: aiRes.model,
        provider: aiRes.provider,
      });
    }

    // Arabic mode
    switch (action) {
      case "generate_intro":
        userPrompt = `اكتب فقرة مقدمة وزارية بليغة (من 3 إلى 4 أسطر، مع ترك مسافة بادئة بمقدار أربع مسافات في بدايتها) لموضوع التعبير التالي: "${topicTitle}".
يجب أن تتضمن المقدمة تمهيداً رصيناً ودمجاً ذكياً مع عنوان الموضوع وسؤالاً تشويقياً في نهايتها ينتهي بعلامة استفهام (؟).
أرجع نص الفقرة فقط جاهزاً للإدراج في دفتر الإجابة.`;
        break;

      case "generate_body1_witness":
        userPrompt = `اكتب الفقرة الأولى من العرض (من 5 إلى 6 أسطر، مع ترك مسافة بادئة في بدايتها) لموضوع التعبير: "${topicTitle}".
تتضمن جملة مفتاحية معبرة، وشرحاً عميقاً مترابطاً للفكرة مع الفاصلة المنقوطة (؛)، وشاهداً مناسباً ممهداً له بين علامتي تنصيص « » إن ناسب السياق.
أرجع نص الفقرة فقط جاهزاً للإدراج.`;
        break;

      case "generate_body2_firas":
        userPrompt = `اكتب الفقرة الثانية من العرض (من 5 إلى 6 أسطر، مع ترك مسافة بادئة في بدايتها) لموضوع التعبير: "${topicTitle}" تناقش تكامل أدوار الفرد والأسرة والمجتمع والمؤسسات بأسلوب أدبي مترابط وسلس.
أرجع نص الفقرة فقط جاهزاً للإدراج.`;
        break;

      case "generate_conclusion":
        userPrompt = `اكتب فقرة خاتمة مركزة وبليغة (من 3 إلى 4 أسطر، مع ترك مسافة بادئة في بدايتها) لموضوع التعبير: "${topicTitle}" تلخص الفكرة وتقدم توصية عملية ملهمة.
أرجع نص الفقرة فقط جاهزاً للإدراج.`;
        break;

      case "smart_continue_writing":
        userPrompt = `يكتب الطالب موضوع تعبير عربي بعنوان «${topicTitle}»، وهذا ما كتبه حتى الآن:
"""
${currentText || topicTitle}
"""
اكتب جملتين إلى ثلاث جمل عربية فصيحة ومترابطة تكمل آخر فكرة توقف عندها الطالب بسلاسة تامة دون تكرار ما كتبه. أرجع الجمل المكملة فقط.`;
        break;

      case "fix_grammar_keep_voice":
        userPrompt = `فيما يلي مسودة تعبير كتبها الطالب حول «${topicTitle}»:
"""
${currentText || topicTitle}
"""
صحّح فقط أخطاء الهمزات (الوصل والقطع والمتطرفة) والتاء المربوطة والهاء والنحو وعلامات الترقيم، مع الحفاظ التام على كلمات الطالب وأفكاره وأسلوبه الشخصي دون استبدال فقراته.
أرجع النص المصحح فقط.`;
        break;

      case "translate_and_upgrade_idea":
        userPrompt = `يريد الطالب التعبير عن الفكرة البسيطة أو العامية التالية داخل موضوع تعبير بعنوان «${topicTitle}»:
الفكرة: «${ideaInput}»

قدّم له 3 صياغات عربية فصيحة متدرجة الجمال جاهزة للإدراج:
1) [صياغة فصيحة واضحة ومباشرة]: ...
2) [صياغة أدبية بصورة فنية وتشبيه]: ...
3) [صياغة بلاغية مؤثرة بأسلوب إنشائي]: ...`;
        break;

      case "elevate_current_text":
        userPrompt = `فيما يلي نص كتبه الطالب حول موضوع "${topicTitle}":
"""
${currentText || topicTitle}
"""
قم بتحرير هذا النص وترفيعه لغوياً وأسلوبياً وبلاغياً ليحصد العلامة الكاملة (${
          scale === "grade11_15" ? "15/15" : "30/30"
        }):
- صحح جميع أخطاء الهمزات والتاء المربوطة والهاء والنحو.
- قسّم النص إلى فقرات واضحة مترابطة مع العنوان في السطر الأول ومسافة بادئة لكل فقرة.
- قوِّ أدوات الربط والتصوير الأدبي وعلامات الترقيم الدقيقة.
أرجع النص المحرر الكامل فقط جاهزاً للإدراج في المحرر.`;
        break;

      case "generate_full_model":
        userPrompt = `اكتب موضوع تعبير متكامل بمستوى العلامة الكاملة (${
          scale === "grade11_15" ? "15/15" : "30/30"
        }) حول عنوان: "${topicTitle}"، والفن المطلوب هو: (${
          genre === "letter"
            ? "رسالة شخصية مكتملة الأركان"
            : genre === "diary"
            ? "مذكرات يومية سردية"
            : genre === "report"
            ? "تقرير بحثي موثق مع توصيات"
            : "مقالة أدبية مترابطة من 4 فقرات"
        }).
التزم بكتابة العنوان في السطر الأول، وترك مسافة بادئة أول كل فقرة، وترابط الأفكار وجمال اللغة وعلامات الترقيم.
أرجع النص الكامل فقط.`;
        break;

      case "generate_firas_map":
      default:
        userPrompt = `ولّد للطالب خارطة أفكار وصور فنية وشواهد اختيارية مخصصة لموضوع: "${topicTitle}" تشمل:
1. خمس أفكار وجمل فصيحة تغطي زوايا الموضوع (الفرد، الأسرة، المجتمع، القيم، الإعلام).
2. ثلاث صور فنية واستعارات مبتكرة لهذا الموضوع تحديداً.
3. شاهدين اختياريين (آية أو حديث + بيت شعر) يناسبان الفكرة.`;
        break;
    }

    const aiRes = await callGeminiAI({
      systemInstruction: AI_PROMPTS.chatCoachSystemPrompt,
      userPrompt,
      maxTokens: 1500,
      temperature: 0.45,
      accessToken,
    });

    return NextResponse.json({
      result: aiRes.text.trim(),
      model: aiRes.model,
      provider: aiRes.provider,
    });
  } catch (error: unknown) {
    console.error("Error in /api/ai-assist:", error);
    if (error instanceof PlatformAiError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "تعذّر توليد النص الذكي حالياً.",
      },
      { status: 500 }
    );
  }
}
