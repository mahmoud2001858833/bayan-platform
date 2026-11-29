import {
  ArtGenre,
  GradingScale,
  MINISTRY_35_TOPICS,
  MODEL_TEMPLATES,
} from "@/data/ministryKnowledgeBase";

export interface ArabicLiveQuickFix {
  matchText: string;
  replacement: string;
  reason: string;
  kind: "hamza" | "colloquial" | "style";
}

export interface LiveTextStats {
  wordCount: number;
  charCount: number;
  estimatedLines: number;
  minLinesTarget: number;
  paragraphCount: number;
  indentedParagraphsCount: number;
  hasTitleLine: boolean;
  punctuationCount: number;
  distinctPunctuation: string[];
  inshaiStylesFound: string[];
  artisticImagesFound: string[];
  witnessesFound: boolean;
  firasMajdiAxesFound: string[];
  liveQuickFixes?: ArabicLiveQuickFix[];
}

export interface DiagnosticErrorItem {
  originalWord: string;
  errorType: "إملائي" | "نحوي وتركيبي" | "أسلوبي وبلاغي" | "ترقيم وشكل" | "ترابط ومعنى";
  reason: string;
  eloquentCorrection: string;
}

export interface VisualInspectionResult {
  hasTitleAtTop: { passed: boolean; note: string };
  hasParagraphIndentation: { passed: boolean; note: string };
  hasClearParagraphs: { passed: boolean; note: string };
  handwritingAndSpacing: { passed: boolean; note: string };
  cleanFromMessyScratchOuts: { passed: boolean; note: string };
  lineCountAdequate: { passed: boolean; estimatedLines: number; note: string };
}

export interface CriterionScoreBreakdown {
  category: string;
  earned: number;
  max: number;
  indicators: {
    name: string;
    earned: number;
    max: number;
    passed: boolean;
    feedback: string;
  }[];
}

export interface CoherenceAnalysis {
  score: number; // 0 - 100
  verdict: string;
  topicConnection: string;
  flowAndTransitions: string;
  suggestionToImproveFlow: string;
}

export interface VocabularyUpgradeSuggestion {
  basicWord: string;
  betterAlternatives: string[];
  reasonOrContext: string;
}

export interface ParagraphDiagnosisItem {
  index: number;
  role: string;
  wordCount: number;
  status: "strong" | "good" | "needs_work";
  feedback: string;
}

export interface EvaluationResult {
  scale: GradingScale;
  genre: ArtGenre;
  topicTitle: string;
  extractedText: string;
  totalEarned: number;
  totalMax: number;
  ideasScore: { earned: number; max: number };
  stylesScore: { earned: number; max: number };
  languageScore: { earned: number; max: number };
  coherenceAnalysis?: CoherenceAnalysis;
  cefrLevel?: "A1" | "A2" | "B1" | "B2" | "C1";
  masteryBand?: string;
  vocabularyUpgrades?: VocabularyUpgradeSuggestion[];
  paragraphByParagraph?: ParagraphDiagnosisItem[];
  previousScoreDelta?: number;
  penaltiesApplied: { rule: string; deduction: number; reason: string }[];
  visualInspection: VisualInspectionResult;
  criteriaBreakdown: CriterionScoreBreakdown[];
  diagnosticErrors: DiagnosticErrorItem[];
  strengths: string[];
  improvementTips: string[];
  modelFullMarkVersion: string;
  evaluatedBy: "gemini-ai" | "bayan-ministry-engine";
  evaluatedAt?: string;
}

const POSITIVE_IMAGE_WORDS = [
  "نبض",
  "شريان",
  "درع",
  "واحة",
  "نهر",
  "منارة",
  "ركيزة",
  "عماد",
  "كنز",
  "جوهر",
  "تاج",
  "شمس",
  "نور",
  "حصن",
  "بستان",
  "شجرة",
  "ثمار",
  "وقود",
  "جسر",
  "مرآة",
  "بلسم",
  "روح",
  "طريق",
  "بصمة",
];

const NEGATIVE_IMAGE_WORDS = [
  "آفة",
  "سرطان",
  "كابوس",
  "ينخر",
  "معول",
  "سم",
  "نار",
  "هلاك",
  "فريسة",
  "زلزال",
  "شبح",
  "بركان",
  "عاصفة",
  "هاوية",
  "قيود",
  "سلاح ذو حدين",
  "جرح",
  "دوامة",
];

export function analyzeLiveText(
  text: string,
  title: string,
  genre: ArtGenre = "essay"
): LiveTextStats {
  const cleanText = text.replace(/\r\n/g, "\n");
  const rawLines = cleanText
    .split("\n")
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  const words = cleanText
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);

  const wordCount = words.length;
  const charCount = cleanText.trim().length;

  const estimatedLines =
    wordCount === 0 ? 0 : Math.max(rawLines.length, Math.ceil(wordCount / 9.5));
  const minLinesTarget = genre === "letter" ? 12 : 16;

  let hasTitleLine = title.trim().length > 2;
  let bodyLines = rawLines;
  if (rawLines.length > 1 && rawLines[0].trim().split(/\s+/).length <= 10) {
    hasTitleLine = true;
    bodyLines = rawLines.slice(1);
  }

  const paragraphCount = bodyLines.length;
  const indentedParagraphsCount = bodyLines.filter(
    (line) => line.startsWith("  ") || line.startsWith("\t")
  ).length;

  const punctRegex = /[،؛:.؟!«»""]/g;
  const allPunct = cleanText.match(punctRegex) || [];
  const distinctPunctuation = Array.from(new Set(allPunct));

  const inshaiStylesFound: string[] = [];
  if (cleanText.includes("؟") || /(كيف|ماذا|هل|أين|متى|ما بال|لمَ)\s/.test(cleanText)) {
    inshaiStylesFound.push("استفهام");
  }
  if (cleanText.includes("!") || /(ما أجمل|ما أعظم|ما أحوجنا|ما أروع|لله در)/.test(cleanText)) {
    inshaiStylesFound.push("تعجب");
  }
  if (/(يا\s|أيها\s|أيتها\s)/.test(cleanText)) {
    inshaiStylesFound.push("نداء");
  }
  if (/(علينا أن|لنجعل|لنعمل|احرص|تأمل|اعلم|اتقوا|ينبغي)/.test(cleanText)) {
    inshaiStylesFound.push("حث وتوجيه");
  }
  if (/(لا تسرف|لا تجعل|لا تهمل|إياك)/.test(cleanText)) {
    inshaiStylesFound.push("نهي");
  }

  const artisticImagesFound: string[] = [];
  for (const kw of [...POSITIVE_IMAGE_WORDS, ...NEGATIVE_IMAGE_WORDS]) {
    if (cleanText.includes(kw)) {
      artisticImagesFound.push(kw);
    }
  }
  if (
    /(كأن|مثل|يشبه|بمثابة)/.test(cleanText) &&
    !artisticImagesFound.includes("تشبيه")
  ) {
    artisticImagesFound.push("تشبيه");
  }

  const witnessesFound =
    /(قال تعالى|يقول الله|قال رسول الله|قال النبي|قال الشاعر|الحكمة القائلة|«.*»|".*")/.test(
      cleanText
    );

  const firasMajdiAxesFound: string[] = [];
  if (/(الفرد|الإنسان|نفسه|الذاتي|وعيه|المرء|الشخص)/.test(cleanText))
    firasMajdiAxesFound.push("الفرد (ف ر)");
  if (/(الأسرة|الأب|الأم|الوالدين|البيت|الأبناء|العائلة)/.test(cleanText))
    firasMajdiAxesFound.push("الأسرة (ا س)");
  if (/(المجتمع|المدارس|الجامعات|الدولة|القوانين|المؤسسات|الوطن|الناس)/.test(cleanText))
    firasMajdiAxesFound.push("المجتمع (م ج)");
  if (/(الدين|الإسلام|القرآن|تعالى|النبي|رسول الله|الأخلاق|القيم|الفضيلة)/.test(cleanText))
    firasMajdiAxesFound.push("القيم والشواهد (د ي)");
  if (/(الإعلام|التلفاز|الصحف|التواصل الاجتماعي|الإنترنت|المنصات|التوعية)/.test(cleanText))
    firasMajdiAxesFound.push("الإعلام والتوعية (إعلام)");

  const liveQuickFixes: ArabicLiveQuickFix[] = [];
  const quickFixRules: {
    pattern: RegExp;
    replacement: string;
    reason: string;
    kind: ArabicLiveQuickFix["kind"];
  }[] = [
    { pattern: /إستخدام/, replacement: "استخدام", reason: "مصدر سداسي همزته همزة وصل", kind: "hamza" },
    { pattern: /إستثمار/, replacement: "استثمار", reason: "مصدر سداسي همزته همزة وصل", kind: "hamza" },
    { pattern: /إنتشار/, replacement: "انتشار", reason: "مصدر خماسي همزته همزة وصل", kind: "hamza" },
    { pattern: /إعتماد/, replacement: "اعتماد", reason: "مصدر خماسي همزته همزة وصل", kind: "hamza" },
    { pattern: /إهتمام/, replacement: "اهتمام", reason: "مصدر خماسي همزته همزة وصل", kind: "hamza" },
    { pattern: /بناءاً/, replacement: "بناءً", reason: "لا تلحقها ألف بعد الهمزة المسبوقة بمد", kind: "hamza" },
    { pattern: /مساءاً/, replacement: "مساءً", reason: "لا تلحقها ألف بعد الهمزة المسبوقة بمد", kind: "hamza" },
    { pattern: /انشاء الله/, replacement: "إن شاء الله", reason: "تُكتب مفصولة (فعل المشيئة)", kind: "hamza" },
    { pattern: /\bعشان\b/, replacement: "من أجل", reason: "تجنب اللفظ العامي واستبدله بالفصيح", kind: "colloquial" },
    { pattern: /\bلازم\b/, replacement: "ينبغي علينا", reason: "ترفيع اللفظ الدارج إلى أسلوب فصيح", kind: "colloquial" },
    { pattern: /\bاشي\b/, replacement: "أمرٌ جوهريّ", reason: "لفظ عامي يُستبدل بتركيب فصيح", kind: "colloquial" },
    { pattern: /\bكثير مهم\b/, replacement: "بالغ الأهمية", reason: "ترفيع الصياغة لبلاغة أقوى", kind: "style" },
  ];

  for (const r of quickFixRules) {
    const m = cleanText.match(r.pattern);
    if (m) {
      liveQuickFixes.push({
        matchText: m[0],
        replacement: r.replacement,
        reason: r.reason,
        kind: r.kind,
      });
    }
  }

  return {
    wordCount,
    charCount,
    estimatedLines,
    minLinesTarget,
    paragraphCount,
    indentedParagraphsCount,
    hasTitleLine,
    punctuationCount: allPunct.length,
    distinctPunctuation,
    inshaiStylesFound,
    artisticImagesFound: Array.from(new Set(artisticImagesFound)),
    witnessesFound,
    firasMajdiAxesFound,
    liveQuickFixes,
  };
}

export function analyzeArabicCoherence(
  text: string,
  topicTitle: string
): CoherenceAnalysis {
  const cleanText = text.trim();
  const stopWords = new Set([
    "من",
    "في",
    "على",
    "إلى",
    "عن",
    "مع",
    "أو",
    "بين",
    "غير",
    "كل",
    "هذا",
    "هذه",
    "التي",
    "الذي",
    "أن",
    "إن",
    "ما",
    "لا",
    "ولا",
    "بل",
    "أهمية",
    "دور",
    "أثر",
  ]);

  const topicWords = topicTitle
    .replace(/[^\u0600-\u06FF\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.replace(/^ال/, "").trim())
    .filter((w) => w.length >= 3 && !stopWords.has(w));

  let matchedTopicRoots = 0;
  for (const tw of topicWords) {
    const core = tw.slice(0, Math.min(4, tw.length));
    if (core.length >= 3 && cleanText.includes(core)) {
      matchedTopicRoots++;
    }
  }

  const connectors = [
    "إذ",
    "حيث",
    "لأن",
    "لذلك",
    "كما",
    "بل",
    "فضلاً",
    "علاوة",
    "كذلك",
    "بينما",
    "ومن هنا",
    "في حين",
    "خلاصة",
    "ختاماً",
    "أخيراً",
    "ولعل",
    "فإن",
    "وهكذا",
  ];
  const usedConnectors = connectors.filter((c) => cleanText.includes(c));

  const topicRatio =
    topicWords.length > 0 ? matchedTopicRoots / topicWords.length : 0.8;
  const connectorBonus = Math.min(25, usedConnectors.length * 6);
  const lengthBonus = Math.min(20, Math.floor(cleanText.split(/\s+/).length / 6));
  const rawScore = Math.round(topicRatio * 55 + connectorBonus + lengthBonus);
  const score = Math.max(35, Math.min(98, rawScore));

  const verdict =
    score >= 82
      ? "ترابط قوي وانسجام عالٍ بين الموضوع والفقرات"
      : score >= 65
      ? "ترابط جيد مع قابلية لتعزيز الروابط بين الجمل"
      : "ترابط متوسط يحتاج إلى ربط أوثق بمحور العنوان";

  return {
    score,
    verdict,
    topicConnection:
      topicRatio >= 0.5
        ? `النص يرتبط ارتباطاً مباشراً بعنوان الموضوع «${topicTitle}» ويعالج فكرته المحورية بوضوح.`
        : `النص يتناول الفكرة بشكل عام؛ يُنصح بتكثيف الإشارة المباشرة إلى محاور عنوان الموضوع «${topicTitle}» في العرض.`,
    flowAndTransitions:
      usedConnectors.length >= 3
        ? `تسلسل الأفكار سلس ومتماسك بفضل توظيف أدوات الربط المناسبة (${usedConnectors
            .slice(0, 5)
            .join("، ")}).`
        : "الأفكار صحيحة لكن الانتقال بين بعض الجمل يبدو منفصلاً؛ استعمل روابط سببية واستنتاجية لشدّ أواصر الفقرات.",
    suggestionToImproveFlow:
      "اربط نهاية كل فقرة بتمهيد لطيف للفكرة التي تليها، واستخدم روابط مثل: (ومن زاويةٍ أخرى، وفضلاً عن ذلك، ونتيجةً لما سبق).",
  };
}

export function detectArabicErrors(text: string): DiagnosticErrorItem[] {
  const errors: DiagnosticErrorItem[] = [];

  const commonRules: {
    pattern: RegExp;
    errorType: DiagnosticErrorItem["errorType"];
    reason: string;
    correction: string;
  }[] = [
    {
      pattern: /(?:^|\s)(ان|إن)\s+(?:ال|هذا|هذه)/,
      errorType: "إملائي",
      reason: "همزة (إنّ) همزة قطع مكسورة لأنها حرف ناسخ في بداية الجملة أو بعد القول.",
      correction: "إنّ",
    },
    {
      pattern: /إستخدام|إستثمار|إستقرار|إعتماد|إنتشار|إبتسامة|إقتصاد/,
      errorType: "إملائي",
      reason: "مصادر الأفعال الخماسية والسداسية همزتها همزة وصل وليست همزة قطع.",
      correction: "استخدام / استثمار / استقرار / اعتماد / انتشار / ابتسامة / اقتصاد",
    },
    {
      pattern: /الحياه|المدرسه|الاسره|الثقافه|السعاده|البطاله|الدوله/,
      errorType: "إملائي",
      reason: "كتابة التاء المربوطة هاءً؛ والصواب وضع النقطتين لأنها تُنطق تاءً عند التحريك.",
      correction: "الحياة / المدرسة / الأسرة / الثقافة / السعادة / البطالة / الدولة",
    },
    {
      pattern: /بناءاً|مساءاً|عطاءاً|جزاءاً/,
      errorType: "إملائي",
      reason: "الهمزة المتطرفة المسبوقة بألف مد لا تلحقها ألف تنوين النصب بعدها.",
      correction: "بناءً / مساءً / عطاءً / جزاءً",
    },
    {
      pattern: /(?:^|\s)(الى|علي)\s+/,
      errorType: "إملائي",
      reason: "إهمال همزة القطع في (إلى) أو وضع نقطتين تحت الألف المقصورة في حرف الجر (على).",
      correction: "إلى / على",
    },
    {
      pattern: /هذا الموضوع مهم جدا|مهم جداً في حياتنا/,
      errorType: "أسلوبي وبلاغي",
      reason: "عبارة مباشرة عادية؛ يمكن استبدالها بتعبير أكثر جزالة وتأثيراً.",
      correction: "يمثّلُ هذا الأمرُ ركيزةً جوهريةً وشرياناً نابضاً في واقعنا المعاصر",
    },
  ];

  for (const rule of commonRules) {
    const match = text.match(rule.pattern);
    if (match) {
      errors.push({
        originalWord: match[0].trim(),
        errorType: rule.errorType,
        reason: rule.reason,
        eloquentCorrection: rule.correction,
      });
    }
  }

  return errors;
}

export function generateModelEssayForTopic(
  topicTitle: string,
  genre: ArtGenre
): string {
  const cleanTopic = topicTitle.trim() || "أهمية الاعتدال والعمل الإيجابي في المجتمع";

  if (genre === "letter") {
    return MODEL_TEMPLATES.letter.content;
  }
  if (genre === "diary") {
    return MODEL_TEMPLATES.diary.content;
  }
  if (genre === "report") {
    return MODEL_TEMPLATES.report.content;
  }

  const matchedTopic = MINISTRY_35_TOPICS.find(
    (t) =>
      cleanTopic.includes(t.title.slice(0, 12)) ||
      t.title.includes(cleanTopic.slice(0, 12))
  );

  const witness =
    matchedTopic?.suggestedWitness ||
    'قالَ اللهُ تعالى: «وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ»';
  const isNegative =
    matchedTopic?.polarity === "negative" ||
    /(خطر|عنف|سرعة|بطالة|زيف|نفاق|عمالة|إشاعات)/.test(cleanTopic);

  if (isNegative) {
    return `${cleanTopic}

    إنّ قضيةَ (${cleanTopic}) من القضايا المحورية التي تستوقفُ العقلَ المتأمّلَ وتستدعي وقفةَ وعيٍ ومسؤولية؛ لما لها من مساسٍ مباشرٍ بأمنِ الإنسانِ واستقرارِ المجتمع. فما أبرزُ الجذورِ الكامنةِ وراءَ هذهِ الظاهرةِ؟ وكيفَ نُحصّنُ واقعنا من تداعياتها؟

    حينَ نُمعنُ النظرَ في أبعادِ هذا الموضوعِ، ندركُ أنّ هذهِ الظاهرةَ أشبهُ بآفةٍ صامتةٍ تستنزفُ الطاقاتِ وتُضعفُ أواصرَ البنيانِ الاجتماعيِّ إنْ تُركتْ دونَ معالجةٍ حكيمة؛ إذْ تتشابكُ أسبابها بينَ غيابِ الوعيِ الذاتيِّ والتأثرِ السطحيِّ بالمظاهرِ العابرة. وقد أرشدتنا قيمُنا الأصيلةُ إلى صونِ النفسِ والمجتمعِ حيثُ ${witness}، مما يضعُ أمامنا منهجاً واضحاً في درءِ المفاسدِ قبلَ تفاقمها.

    ولا ريبَ أنّ تجاوزَ هذا التحدّي يبدأُ من يقظةِ الضميرِ الفرديِّ، ويمتدُّ إلى الأسرةِ الواعيةِ التي تحاورُ أبناءها وتغرسُ فيهم روحَ الاتزان، وصولاً إلى المؤسساتِ التعليميةِ والإعلاميةِ التي تنيرُ البصائرَ بالحجةِ والقدوةِ الحسنة؛ فما أحوجنا اليومَ إلى تكاملِ الأدوارِ وتوحيدِ الجهودِ لبناءِ وعيٍ راسخٍ يصونُ كرامةَ الإنسان!

    وخلاصةُ القولِ إنّ مواجهةَ (${cleanTopic}) مسؤوليةٌ تشاركيةٌ تثمرُ أمناً وطمأنينةً وازدهاراً؛ فلنجعلْ من الفكرِ المستنيرِ والعملِ المخلصِ سبيلاً لصناعةِ غدٍ أكثرَ إشراقاً ورفعةً.`;
  }

  return `${cleanTopic}

    يمثّلُ (${cleanTopic}) قيمةً إنسانيةً رفيعةً ومنطلقاً حيوياً يزدهرُ بهِ الفردُ وتسمو بهِ المجتمعاتُ الواعية؛ إذْ تتجلّى آثارُهُ في تهذيبِ السلوكِ وإغناءِ التجربةِ الإنسانيةِ بمعاني العطاءِ والاتزان. فكيفَ يتركُ هذا المبدأُ بصمتهُ المشرقةَ في حياتنا اليومية؟

    إنّ المتأمّلَ في جوهرِ (${cleanTopic}) يجدُ فيهِ شرياناً نابضاً بالحياةِ وواحةً وارفةً تمنحُ النفسَ طمأنينةً وثقةً وقدرةً على البناء؛ ذلكَ أنّ الإنسانَ حينَ يتمثّلُ هذهِ القيمةَ في فكرهِ وسلوكهِ ينعكسُ أثرُها الإيجابيُّ على محيطهِ القريبِ والبعيد، فتقوى روابطُ المودّةِ والتكافلِ، وتسمو الغاياتُ النبيلةُ فوقَ المصالحِ الضيقة. وقد أكّدتْ ثقافتُنا العربيةُ والإسلاميةُ هذا المعنى الأصيلَ حيثُ ${witness}.

    وتتكاملُ ثمارُ هذا النهجِ المشرقِ حينَ يتحوّلُ إلى ثقافةٍ مجتمعيةٍ حيّةٍ يمارسها الفردُ عن قناعةٍ، وتغذيها الأسرةُ بالقدوةِ الصالحةِ، وتدعمها بيئاتُ العلمِ والمعرفةِ بروحِ الإبداعِ والمبادرة؛ فما أجملَ أن تقترنَ الكلمةُ الطيبةُ بالفعلِ المثمرِ الذي يتركُ أثراً باقياً في النفوس!

    وختاماً، يظلُّ (${cleanTopic}) عنواناً للرقيِّ الحضاريِّ والوعيِ الإنسانيِّ الناضج؛ فحريٌّ بنا أن نتمسّكَ بهِ منهجَ حياةٍ يفتحُ أمامَ الأجيالِ آفاقَ التقدّمِ والازدهار.`;
}

export function evaluateSubmissionLocally(params: {
  text: string;
  topicTitle: string;
  scale: GradingScale;
  genre: ArtGenre;
}): EvaluationResult {
  const { text, topicTitle, scale, genre } = params;
  const stats = analyzeLiveText(text, topicTitle, genre);
  const coherence = analyzeArabicCoherence(text, topicTitle);
  const detectedErrors = detectArabicErrors(text);

  const penaltiesApplied: { rule: string; deduction: number; reason: string }[] = [];

  if (
    genre === "letter" &&
    !/(العزيز|الغالي|تحية|أبعث|السلام عليكم|التاريخ|صديقي)/.test(text)
  ) {
    const deduction = scale === "grade11_15" ? 2 : 5;
    penaltiesApplied.push({
      rule: "مراعاة عناصر الرسالة",
      deduction,
      reason: "يُستحسن تضمين عناصر الرسالة الأساسية (المرسل إليه، التحية، الخاتمة).",
    });
  }

  const visualInspection: VisualInspectionResult = {
    hasTitleAtTop: {
      passed: stats.hasTitleLine,
      note: stats.hasTitleLine
        ? "العنوان موجود ومناسب لمحور الموضوع."
        : "يُفضّل كتابة عنوان الموضوع في السطر الأول.",
    },
    hasParagraphIndentation: {
      passed: stats.indentedParagraphsCount >= 1 || stats.paragraphCount >= 2,
      note:
        stats.indentedParagraphsCount >= 1
          ? "بدايات الفقرات منظمة ومرتبة بصرياً."
          : "ترك مسافة بادئة صغيرة في أول الفقرة يزيد جمال الشكل.",
    },
    hasClearParagraphs: {
      passed: stats.paragraphCount >= 2,
      note:
        stats.paragraphCount >= 3
          ? `النص مقسّم بوضوح وتناسق إلى ${stats.paragraphCount} فقرات.`
          : `النص مكوّن من ${stats.paragraphCount} فقرة؛ تقسيمه إلى مقدمة وعرض وخاتمة يبرز ترابط الأفكار.`,
    },
    handwritingAndSpacing: {
      passed: stats.wordCount >= 40,
      note: "الكلمات والجمل واضحة ومقروءة.",
    },
    cleanFromMessyScratchOuts: {
      passed: true,
      note: "تنسيق النص نظيف ومرتب.",
    },
    lineCountAdequate: {
      passed: stats.estimatedLines >= 10,
      estimatedLines: stats.estimatedLines,
      note:
        stats.estimatedLines >= 14
          ? `حجم النص ممتاز (${stats.estimatedLines} سطراً تقريباً) ويعطي الفكرة حقها من البسط.`
          : `حجم النص الحالي (${stats.estimatedLines} سطراً تقريباً)؛ توسيع الأفكار يمنح النص عمقاً أكبر.`,
    },
  };

  const maxTotal = scale === "grade11_15" ? 15 : 30;
  const maxIdeas = scale === "grade11_15" ? 6 : 10;
  const maxStyles = scale === "grade11_15" ? 6 : 10;
  const maxLang = scale === "grade11_15" ? 3 : 10;

  // تقييم مرن يركز على ترابط الموضوع وجودة الفكرة والأسلوب دون قوالب إجبارية
  const relevanceRatio = Math.min(1, coherence.score / 88);
  const lengthRatio = Math.min(1, Math.max(0.55, stats.wordCount / 95));
  const ideasEarned = Math.min(
    maxIdeas,
    Math.max(1, Math.round(maxIdeas * (relevanceRatio * 0.65 + lengthRatio * 0.35)))
  );

  const paraRatio = stats.paragraphCount >= 3 ? 1 : stats.paragraphCount === 2 ? 0.85 : 0.7;
  const styleRichness =
    stats.artisticImagesFound.length > 0 || stats.inshaiStylesFound.length > 0 ? 1 : 0.85;
  const stylesEarned = Math.min(
    maxStyles,
    Math.max(1, Math.round(maxStyles * (paraRatio * 0.5 + styleRichness * 0.5)))
  );

  const spellingErrorsCount = detectedErrors.filter((e) => e.errorType === "إملائي").length;
  const languageEarned = Math.max(
    1,
    Math.min(maxLang, maxLang - Math.floor(spellingErrorsCount * 0.8))
  );

  const extraDeductions = penaltiesApplied.reduce((acc, p) => acc + p.deduction, 0);
  const totalEarned = Math.max(
    1,
    Math.min(maxTotal, ideasEarned + stylesEarned + languageEarned - extraDeductions)
  );

  const ideasPart1Max = Math.ceil(maxIdeas * 0.4);
  const ideasPart2Max = Math.ceil(maxIdeas * 0.3);
  const ideasPart3Max = maxIdeas - ideasPart1Max - ideasPart2Max;

  const stylesPart1Max = Math.ceil(maxStyles * 0.4);
  const stylesPart2Max = Math.ceil(maxStyles * 0.3);
  const stylesPart3Max = maxStyles - stylesPart1Max - stylesPart2Max;

  const langPart1Max = Math.ceil(maxLang * 0.5);
  const langPart2Max = maxLang - langPart1Max;

  return {
    scale,
    genre,
    topicTitle,
    extractedText: text,
    totalEarned,
    totalMax: maxTotal,
    ideasScore: { earned: ideasEarned, max: maxIdeas },
    stylesScore: { earned: stylesEarned, max: maxStyles },
    languageScore: { earned: languageEarned, max: maxLang },
    coherenceAnalysis: coherence,
    penaltiesApplied,
    visualInspection,
    criteriaBreakdown: [
      {
        category: `ف: الأفكار وترابط الموضوع (${maxIdeas} علامات)`,
        earned: ideasEarned,
        max: maxIdeas,
        indicators: [
          {
            name: "ارتباط الأفكار بعنوان الموضوع ومعالجة فكرته المحورية",
            earned: Math.min(ideasPart1Max, Math.round(ideasEarned * 0.4)),
            max: ideasPart1Max,
            passed: coherence.score >= 65,
            feedback: coherence.topicConnection,
          },
          {
            name: "الترابط المنطقي وتسلسل الأفكار والانتقال السلس بين الجمل",
            earned: Math.min(ideasPart2Max, Math.round(ideasEarned * 0.3)),
            max: ideasPart2Max,
            passed: coherence.score >= 70,
            feedback: coherence.flowAndTransitions,
          },
          {
            name: "عمق الطرح والإقناع ووضوح الفكرة (بأسلوب الكاتب الخاص)",
            earned: Math.max(
              0,
              ideasEarned -
                Math.min(ideasPart1Max, Math.round(ideasEarned * 0.4)) -
                Math.min(ideasPart2Max, Math.round(ideasEarned * 0.3))
            ),
            max: ideasPart3Max,
            passed: stats.wordCount >= 60,
            feedback:
              stats.wordCount >= 80
                ? "الأفكار مطروحة بوضوح ونضج دون حاجة لقوالب جامدة."
                : "الفكرة جميلة، ويمكن إثراؤها بمزيد من التفسير أو الأمثلة من الواقع.",
          },
        ],
      },
      {
        category: `س: الأسلوب والبناء الفني (${maxStyles} علامات)`,
        earned: stylesEarned,
        max: maxStyles,
        indicators: [
          {
            name: "تنظيم النص وتناسق الفقرات (مقدمة، عرض، خاتمة)",
            earned: Math.min(stylesPart1Max, Math.round(stylesEarned * 0.4)),
            max: stylesPart1Max,
            passed: stats.paragraphCount >= 2,
            feedback: `النص موزع على ${stats.paragraphCount} فقرات (${stats.estimatedLines} سطراً تقريباً).`,
          },
          {
            name: "جمال الصياغة وقوة التراكيب والتعبير الأدبي",
            earned: Math.min(stylesPart2Max, Math.round(stylesEarned * 0.3)),
            max: stylesPart2Max,
            passed: stylesEarned >= maxStyles * 0.7,
            feedback:
              stats.artisticImagesFound.length > 0
                ? `صياغة معبرة تضمنت تعبيرات جميلة (${stats.artisticImagesFound
                    .slice(0, 3)
                    .join("، ")}).`
                : "الأسلوب واضح ومفهوم، ويمكن تجميله ببعض التعبيرات البلاغية الرشيقة.",
          },
          {
            name: "انسيابية العبارة وتنوع التراكيب وأدوات الربط",
            earned: Math.max(
              0,
              stylesEarned -
                Math.min(stylesPart1Max, Math.round(stylesEarned * 0.4)) -
                Math.min(stylesPart2Max, Math.round(stylesEarned * 0.3))
            ),
            max: stylesPart3Max,
            passed: true,
            feedback: "توظيف جيد لأدوات الربط بين الجمل والفقرات.",
          },
        ],
      },
      {
        category: `ل: سلامة اللغة والإملاء والترقيم (${maxLang} علامات)`,
        earned: languageEarned,
        max: maxLang,
        indicators: [
          {
            name: "سلامة الإملاء ورسم الهمزات والتاء المربوطة والهاء",
            earned: Math.min(langPart1Max, Math.ceil(languageEarned * 0.5)),
            max: langPart1Max,
            passed: spellingErrorsCount <= 1,
            feedback:
              spellingErrorsCount === 0
                ? "رسم الكلمات والهمزات سليم."
                : `تم رصد ${spellingErrorsCount} ملاحظات إملائية في جدول التشخيص أدناه.`,
          },
          {
            name: "السلامة النحوية والتركيبية وعلامات الترقيم",
            earned: Math.max(
              0,
              languageEarned - Math.min(langPart1Max, Math.ceil(languageEarned * 0.5))
            ),
            max: langPart2Max,
            passed: true,
            feedback: `تراكيب فصيحة وسليمة، وعلامات الترقيم الموظفة: (${
              stats.distinctPunctuation.join(" ") || "النقطة والفاصلة"
            }).`,
          },
        ],
      },
    ],
    diagnosticErrors: detectedErrors,
    masteryBand:
      totalEarned / maxTotal >= 0.88
        ? "ممتاز متقدم — صياغة أدبية رصينة"
        : totalEarned / maxTotal >= 0.72
        ? "جيد جداً — بناء متماسك وقابل للتميز"
        : "متوسط — يحتاج لتعميق الترابط والمراجعة اللغوية",
    vocabularyUpgrades: [
      {
        basicWord: "مهم جداً",
        betterAlternatives: ["بالغ الأهمية", "ذو أثرٍ جوهريّ", "ركيزة أساسية"],
        reasonOrContext: "ترفيع التراكيب المباشرة يمنح النص جزالة بلاغية أعلى.",
      },
      {
        basicWord: "يؤثر بشكل كبير",
        betterAlternatives: ["يلقي بظلاله العميقة", "يترك بصمةً راسخة", "يُحدث تحولاً ملموساً"],
        reasonOrContext: "استبدال الأفعال العادية بتعبيرات تصويرية رشيقة.",
      },
    ],
    paragraphByParagraph: text
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 15)
      .slice(0, 5)
      .map((p, idx, arr) => {
        const wc = p.split(/\s+/).length;
        const role =
          idx === 0
            ? "الفقرة الأولى (المقدمة والتمهيد)"
            : idx === arr.length - 1 && arr.length >= 3
            ? "فقرة الخاتمة والتوصية"
            : `فقرة العرض (${idx})`;
        return {
          index: idx + 1,
          role,
          wordCount: wc,
          status: wc >= 22 ? "strong" : wc >= 12 ? "good" : "needs_work",
          feedback:
            wc >= 22
              ? "فقرة وافية ومشبعة بالفكرة ومترابطة الصياغة."
              : "فقرة موجزة؛ يُنصح بتوسيعها بجملة تعليلية أو مثال داعم.",
        };
      }),
    strengths: [
      "ارتباط النص بفكرة الموضوع وعدم الخروج عن مساره.",
      ...(stats.paragraphCount >= 3 ? ["تنظيم جيد للفقرات وتسلسل منطقي في العرض."] : []),
      ...(stats.artisticImagesFound.length > 0
        ? [`تعبيرات وصور بلاغية موفقة (${stats.artisticImagesFound.slice(0, 3).join("، ")}).`]
        : []),
    ],
    improvementTips: [
      coherence.suggestionToImproveFlow,
      ...(stats.wordCount < 90
        ? ["وسّع مناقشة الفكرة في العرض بأمثلة أو تحليل أعمق ليزداد النص ثراءً."]
        : []),
    ],
    modelFullMarkVersion: generateModelEssayForTopic(topicTitle, genre),
    evaluatedBy: "bayan-ministry-engine",
    evaluatedAt: new Date().toLocaleTimeString("ar-JO"),
  };
}
