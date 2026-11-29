import {
  ENGLISH_35_MINISTRY_TOPICS,
  ENGLISH_MODEL_TEMPLATES,
  EnglishArtGenre,
  EnglishGradingScale,
} from "@/data/englishMinistryKnowledgeBase";
import {
  CoherenceAnalysis,
  DiagnosticErrorItem,
  EvaluationResult,
  VisualInspectionResult,
} from "./ministryAnalyzer";

export interface EnglishOverusedWordItem {
  word: string;
  count: number;
  c1Replacements: string[];
  arabicHint: string;
}

export interface EnglishLiveInlineIssue {
  matchText: string;
  issue: string;
  fixReplacement: string;
  type: "grammar" | "punctuation" | "style" | "spelling";
}

export interface LiveEnglishTextStats {
  wordCount: number;
  minWordsTarget: number;
  estimatedLines: number;
  minLinesTarget: number;
  paragraphCount: number;
  indentedParagraphsCount: number;
  hasTitleLine: boolean;
  punctuationCount: number;
  distinctPunctuation: string[];
  cohesiveDevicesFound: string[];
  advancedStructuresFound: string[];
  spersAxesFound: string[];
  sentenceCount: number;
  avgWordsPerSentence: number;
  lexicalDiversityPct: number;
  estimatedCefr: "A1" | "A2" | "B1" | "B2" | "C1";
  cefrScore: number;
  overusedBasicWords: EnglishOverusedWordItem[];
  liveInlineIssues: EnglishLiveInlineIssue[];
}

const COHESIVE_DEVICES = [
  "furthermore",
  "moreover",
  "in addition",
  "however",
  "nevertheless",
  "nonetheless",
  "on the other hand",
  "on the one hand",
  "consequently",
  "therefore",
  "as a result",
  "as a consequence",
  "for instance",
  "for example",
  "in particular",
  "in conclusion",
  "to sum up",
  "all things considered",
  "taking everything into account",
  "first and foremost",
  "not only",
  "despite",
  "in spite of",
  "although",
  "even though",
  "whereas",
  "undoubtedly",
  "ultimately",
];

const C1_LEXIS_WORDS = [
  "pivotal",
  "indispensable",
  "catalyst",
  "cornerstone",
  "double-edged",
  "concerted",
  "sustainable",
  "profound",
  "undeniable",
  "mitigate",
  "foster",
  "cultivate",
  "enhance",
  "detrimental",
  "prevalent",
  "crucial",
  "imperative",
  "prosperous",
  "unprecedented",
  "comprehensive",
  "substantial",
  "inevitably",
  "predominantly",
  "phenomenon",
];

const BASIC_WORDS_DICTIONARY: {
  word: string;
  regex: RegExp;
  c1Replacements: string[];
  arabicHint: string;
}[] = [
  {
    word: "good",
    regex: /\bgood\b/gi,
    c1Replacements: ["beneficial", "advantageous", "constructive", "positive"],
    arabicHint: "بدلاً من good استخدم مفردات أكاديمية أدق مثل مفيد / بنّاء",
  },
  {
    word: "bad",
    regex: /\bbad\b/gi,
    c1Replacements: ["detrimental", "harmful", "adverse", "counterproductive"],
    arabicHint: "بدلاً من bad استخدم ضار / ذو أثر سلبي (detrimental / adverse)",
  },
  {
    word: "very",
    regex: /\bvery\b/gi,
    c1Replacements: ["remarkably", "exceptionally", "profoundly", "significantly"],
    arabicHint: "تجنب تكرار very واستبدلها بظرف أكاديمي قوي",
  },
  {
    word: "big",
    regex: /\bbig\b/gi,
    c1Replacements: ["substantial", "considerable", "far-reaching", "immense"],
    arabicHint: "ارفع مستوى big إلى substantial أو far-reaching",
  },
  {
    word: "important",
    regex: /\bimportant\b/gi,
    c1Replacements: ["crucial", "pivotal", "indispensable", "vital"],
    arabicHint: "استبدل important المكررة بـ pivotal أو indispensable",
  },
  {
    word: "things",
    regex: /\bthings?\b/gi,
    c1Replacements: ["aspects", "factors", "dimensions", "elements"],
    arabicHint: "كلمة thing/things عامة جداً؛ الأفضل aspects أو factors",
  },
  {
    word: "a lot of",
    regex: /\ba lot of\b/gi,
    c1Replacements: ["numerous", "a multitude of", "substantial", "countless"],
    arabicHint: "عبارة a lot of غير رسمية نسبياً؛ استبدلها بـ numerous",
  },
  {
    word: "get",
    regex: /\bget\b/gi,
    c1Replacements: ["acquire", "obtain", "attain", "achieve"],
    arabicHint: "الفعل get عامي في المقالات؛ الأفضل acquire أو obtain",
  },
  {
    word: "help",
    regex: /\bhelp\b/gi,
    c1Replacements: ["facilitate", "empower", "enable", "contribute to"],
    arabicHint: "يمكن تنويع help باستخدام facilitate أو empower",
  },
  {
    word: "problem",
    regex: /\bproblems?\b/gi,
    c1Replacements: ["challenges", "obstacles", "dilemmas", "issues"],
    arabicHint: "نوّع كلمة problem باستخدام challenges أو obstacles",
  },
];

const LIVE_INLINE_RULES: {
  pattern: RegExp;
  type: EnglishLiveInlineIssue["type"];
  issue: string;
  fixFn: (match: RegExpMatchArray) => string;
}[] = [
  {
    pattern: /\s(i)(\s|[.,!?'])/,
    type: "spelling",
    issue: "ضمير المتكلم (I) يُكتب دائماً بحرف كبير Capital I",
    fixFn: (m) => m[0].replace("i", "I"),
  },
  {
    pattern: /\b(However|Furthermore|Moreover|Consequently|Therefore|Nevertheless|Nonetheless)\s+([a-zA-Z])/,
    type: "punctuation",
    issue: "يجب وضع فاصلة (,) مباشرة بعد أداة الربط الأكاديمية",
    fixFn: (m) => `${m[1]}, ${m[2]}`,
  },
  {
    pattern: /\b(For example|For instance|In conclusion|To sum up|In addition|First and foremost|On the other hand|On the one hand)\s+([a-zA-Z])/,
    type: "punctuation",
    issue: "أضف فاصلة (,) بعد العبارة الانتقالية في مطلع الجملة",
    fixFn: (m) => `${m[1]}, ${m[2]}`,
  },
  {
    pattern: /\bdon't\b/i,
    type: "style",
    issue: "تجنب الاختصارات (Contractions) في الكتابة الرسمية",
    fixFn: (m) => (m[0][0] === "D" ? "Do not" : "do not"),
  },
  {
    pattern: /\bcan't\b/i,
    type: "style",
    issue: "استبدل الاختصار بصيغة رسمية كاملة (cannot)",
    fixFn: (m) => (m[0][0] === "C" ? "Cannot" : "cannot"),
  },
  {
    pattern: /\bwon't\b/i,
    type: "style",
    issue: "استبدل الاختصار بصيغة رسمية كاملة (will not)",
    fixFn: (m) => (m[0][0] === "W" ? "Will not" : "will not"),
  },
  {
    pattern: /\bdoesn't\b/i,
    type: "style",
    issue: "استبدل الاختصار بـ does not في المقالة الرسمية",
    fixFn: (m) => (m[0][0] === "D" ? "Does not" : "does not"),
  },
  {
    pattern: /\bisn't\b/i,
    type: "style",
    issue: "استبدل الاختصار بـ is not في الأسلوب الأكاديمي",
    fixFn: (m) => (m[0][0] === "I" ? "Is not" : "is not"),
  },
  {
    pattern: /\baren't\b/i,
    type: "style",
    issue: "استبدل الاختصار بـ are not في الأسلوب الأكاديمي",
    fixFn: (m) => (m[0][0] === "A" ? "Are not" : "are not"),
  },
  {
    pattern: /\bit's\b/i,
    type: "style",
    issue: "اكتبها كاملة (it is) في المقالات والتقارير الرسمية",
    fixFn: (m) => (m[0][0] === "I" ? "It is" : "it is"),
  },
  {
    pattern: /\binformations\b/i,
    type: "grammar",
    issue: "كلمة information غير معدودة ولا تقبل (s) الجمع",
    fixFn: () => "information",
  },
  {
    pattern: /\badvices\b/i,
    type: "grammar",
    issue: "كلمة advice غير معدودة ولا تقبل (s) الجمع",
    fixFn: () => "valuable advice",
  },
  {
    pattern: /\bequipments\b/i,
    type: "grammar",
    issue: "كلمة equipment غير معدودة ولا تقبل (s) الجمع",
    fixFn: () => "equipment",
  },
  {
    pattern: /\bknowledges\b/i,
    type: "grammar",
    issue: "كلمة knowledge غير معدودة ولا تُجمع بـ s",
    fixFn: () => "knowledge",
  },
  {
    pattern: /\bhomeworks\b/i,
    type: "grammar",
    issue: "كلمة homework غير معدودة ولا تُجمع بـ s",
    fixFn: () => "homework",
  },
  {
    pattern: /\bpeoples\b/i,
    type: "grammar",
    issue: "جمع person هو people بدون s",
    fixFn: () => "people",
  },
  {
    pattern: /\bdespite of\b/i,
    type: "grammar",
    issue: "كلمة despite لا يأتي بعدها حرف الجر of أبداً!",
    fixFn: (m) => (m[0][0] === "D" ? "Despite" : "despite"),
  },
  {
    pattern: /\bdiscuss about\b/i,
    type: "grammar",
    issue: "الفعل discuss متعدٍّ بنفسه ولا يأخذ حرف الجر about",
    fixFn: () => "discuss",
  },
  {
    pattern: /\baffect on\b/i,
    type: "grammar",
    issue: "الفعل affect لا يأخذ حرف الجر on (نقول affect directly)",
    fixFn: () => "affect",
  },
  {
    pattern: /\bdepend in\b/i,
    type: "grammar",
    issue: "حرف الجر الصحيح مع depend هو on وليس in",
    fixFn: () => "depend on",
  },
  {
    pattern: /\bmore better\b/i,
    type: "grammar",
    issue: "لا نجمع more مع صيغة المقارنة better (الصواب much better)",
    fixFn: () => "much better",
  },
  {
    pattern: /\balot\b/i,
    type: "spelling",
    issue: "تُكتب مفصولة a lot أو تُستبدل بـ numerous",
    fixFn: () => "a lot",
  },
  {
    pattern: /\benviroment\b/i,
    type: "spelling",
    issue: "خطأ إملائي شائع: ينقصها حرف n قبل m (environment)",
    fixFn: () => "environment",
  },
  {
    pattern: /\bgovernement\b/i,
    type: "spelling",
    issue: "خطأ إملائي: الصواب government بدون e بعد n",
    fixFn: () => "government",
  },
  {
    pattern: /\bbecuase\b/i,
    type: "spelling",
    issue: "خطأ إملائي في ترتيب الحروف: الصواب because",
    fixFn: () => "because",
  },
  {
    pattern: /\brecieve\b/i,
    type: "spelling",
    issue: "قاعدة i before e except after c: الصواب receive",
    fixFn: () => "receive",
  },
  {
    pattern: /\bdefinately\b/i,
    type: "spelling",
    issue: "خطأ إملائي شائع: الصواب definitely",
    fixFn: () => "definitely",
  },
  {
    pattern: /\bseperate\b/i,
    type: "spelling",
    issue: "خطأ إملائي شائع: الصواب separate",
    fixFn: () => "separate",
  },
  {
    pattern: /\bsuccesful\b/i,
    type: "spelling",
    issue: "خطأ إملائي: الصواب successful بحرفي s",
    fixFn: () => "successful",
  },
  {
    pattern: /\bbenifits\b/i,
    type: "spelling",
    issue: "خطأ إملائي: الصواب benefits بحرف e",
    fixFn: () => "benefits",
  },
];

export function analyzeLiveEnglishText(
  text: string,
  title: string,
  genre: EnglishArtGenre = "essay"
): LiveEnglishTextStats {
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
  const minWordsTarget = genre === "letter" ? 100 : 120;
  const estimatedLines =
    wordCount === 0 ? 0 : Math.max(rawLines.length, Math.ceil(wordCount / 8.5));
  const minLinesTarget = genre === "letter" ? 12 : 15;

  let hasTitleLine = title.trim().length > 3 && rawLines.length > 0;
  let bodyLines = rawLines;
  if (rawLines.length > 1 && rawLines[0].trim().split(/\s+/).length <= 13) {
    hasTitleLine = true;
    bodyLines = rawLines.slice(1);
  }

  const paragraphCount = bodyLines.length;
  const indentedParagraphsCount = bodyLines.filter(
    (line) => line.startsWith("  ") || line.startsWith("\t")
  ).length;

  const punctRegex = /[.,;:?!()""]/g;
  const allPunct = cleanText.match(punctRegex) || [];
  const distinctPunctuation = Array.from(new Set(allPunct));

  const sentences = bodyLines
    .join(" ")
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).filter(Boolean).length >= 2);
  const sentenceCount = sentences.length;
  const avgWordsPerSentence =
    sentenceCount > 0 ? Math.round(wordCount / sentenceCount) : 0;

  const normalizedWords = words
    .map((w) => w.toLowerCase().replace(/[^a-z']/g, ""))
    .filter((w) => w.length >= 2);
  const uniqueWords = new Set(normalizedWords);
  const lexicalDiversityPct =
    normalizedWords.length > 0
      ? Math.round((uniqueWords.size / normalizedWords.length) * 100)
      : 0;

  const lower = cleanText.toLowerCase();
  const cohesiveDevicesFound = COHESIVE_DEVICES.filter((cd) =>
    lower.includes(cd)
  );

  const advancedStructuresFound: string[] = [];
  if (/\b(is|are|was|were|be|been|being)\s+\w+(ed|en|wn|lt|pt)\b/i.test(cleanText)) {
    advancedStructuresFound.push("Passive Voice");
  }
  if (/\b(if|unless|provided that|as long as)\b/i.test(cleanText)) {
    advancedStructuresFound.push("Conditional Clause");
  }
  if (/\b(which|who|whose|where|whom)\b/i.test(cleanText)) {
    advancedStructuresFound.push("Relative Clause");
  }
  if (/\b(not only|rarely|seldom|hardly)\b/i.test(cleanText)) {
    advancedStructuresFound.push("Inversion / Emphasis");
  }
  if (/\b(having\s+\w+ed|by\s+\w+ing)\b/i.test(cleanText)) {
    advancedStructuresFound.push("Participle / Gerund Clause");
  }
  const c1WordsMatched = C1_LEXIS_WORDS.filter((cw) => lower.includes(cw));
  if (c1WordsMatched.length > 0) {
    advancedStructuresFound.push(`C1 Lexis (${c1WordsMatched.length})`);
  }

  const spersAxesFound: string[] = [];
  if (/\b(individual|individuals|person|people|citizen|student|self|personal)\b/i.test(cleanText)) {
    spersAxesFound.push("Individual (الفرد)");
  }
  if (
    /\b(family|families|parents|school|schools|education|educational|university|teachers)\b/i.test(
      cleanText
    )
  ) {
    spersAxesFound.push("Family & Education (الأسرة والتعليم)");
  }
  if (
    /\b(society|social|community|communities|economy|economic|jobs|market|public)\b/i.test(
      cleanText
    )
  ) {
    spersAxesFound.push("Society & Economy (المجتمع والاقتصاد)");
  }
  if (
    /\b(government|governments|authorities|laws|regulations|policymakers|ministry|state)\b/i.test(
      cleanText
    )
  ) {
    spersAxesFound.push("Government & Laws (الدولة والقوانين)");
  }
  if (
    /\b(media|internet|platforms|campaigns|awareness|technology|digital)\b/i.test(
      cleanText
    )
  ) {
    spersAxesFound.push("Media & Tech (الإعلام والتكنولوجيا)");
  }

  const overusedBasicWords: EnglishOverusedWordItem[] = [];
  for (const item of BASIC_WORDS_DICTIONARY) {
    const matches = cleanText.match(item.regex);
    if (matches && matches.length >= 1) {
      overusedBasicWords.push({
        word: item.word,
        count: matches.length,
        c1Replacements: item.c1Replacements,
        arabicHint: item.arabicHint,
      });
    }
  }

  const liveInlineIssues: EnglishLiveInlineIssue[] = [];
  for (const rule of LIVE_INLINE_RULES) {
    const m = cleanText.match(rule.pattern);
    if (m) {
      liveInlineIssues.push({
        matchText: m[0],
        issue: rule.issue,
        fixReplacement: rule.fixFn(m),
        type: rule.type,
      });
    }
  }

  // حساب مستوى CEFR التقديري (A1 -> C1) لحظياً
  let cefrScore = 20;
  if (wordCount > 0) {
    const lengthPts = Math.min(22, Math.round((wordCount / 140) * 22));
    const linkerPts = Math.min(22, cohesiveDevicesFound.length * 5);
    const structPts = Math.min(24, advancedStructuresFound.length * 6);
    const c1LexPts = Math.min(20, c1WordsMatched.length * 5);
    const accuracyPts = Math.max(0, 12 - liveInlineIssues.length * 3);
    cefrScore = Math.min(
      98,
      Math.max(15, lengthPts + linkerPts + structPts + c1LexPts + accuracyPts)
    );
  } else {
    cefrScore = 0;
  }

  const estimatedCefr: LiveEnglishTextStats["estimatedCefr"] =
    cefrScore >= 82
      ? "C1"
      : cefrScore >= 64
      ? "B2"
      : cefrScore >= 45
      ? "B1"
      : cefrScore >= 25
      ? "A2"
      : "A1";

  return {
    wordCount,
    minWordsTarget,
    estimatedLines,
    minLinesTarget,
    paragraphCount,
    indentedParagraphsCount,
    hasTitleLine,
    punctuationCount: allPunct.length,
    distinctPunctuation,
    cohesiveDevicesFound,
    advancedStructuresFound,
    spersAxesFound,
    sentenceCount,
    avgWordsPerSentence,
    lexicalDiversityPct,
    estimatedCefr,
    cefrScore,
    overusedBasicWords,
    liveInlineIssues,
  };
}

export function analyzeEnglishCoherence(
  text: string,
  topicTitle: string
): CoherenceAnalysis {
  const lowerText = text.toLowerCase();
  const stopWords = new Set([
    "the",
    "and",
    "for",
    "with",
    "that",
    "this",
    "from",
    "into",
    "about",
    "how",
    "why",
    "what",
    "impact",
    "role",
    "importance",
    "write",
    "essay",
    "report",
    "letter",
  ]);

  const topicWords = topicTitle
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stopWords.has(w));

  let matchedCount = 0;
  for (const tw of topicWords) {
    const stem = tw.slice(0, Math.min(5, tw.length));
    if (lowerText.includes(stem)) {
      matchedCount++;
    }
  }

  const usedLinkers = COHESIVE_DEVICES.filter((cd) => lowerText.includes(cd));
  const topicRatio =
    topicWords.length > 0 ? matchedCount / topicWords.length : 0.8;
  const linkerBonus = Math.min(25, usedLinkers.length * 6);
  const lengthBonus = Math.min(20, Math.floor(text.split(/\s+/).length / 7));
  const score = Math.max(
    40,
    Math.min(98, Math.round(topicRatio * 55 + linkerBonus + lengthBonus))
  );

  const verdict =
    score >= 82
      ? "Strong Coherence & Direct Topic Relevance (ترابط قوي وانسجام عالٍ)"
      : score >= 65
      ? "Good Flow with Room for Stronger Transitions (ترابط جيد)"
      : "Moderate Coherence — Strengthen Topic Connection (ترابط متوسط)";

  return {
    score,
    verdict,
    topicConnection:
      topicRatio >= 0.5
        ? `النص الإنجليزي يرتبط مباشرة بعنوان الموضوع «${topicTitle}» ويعالج أفكاره بوضوح.`
        : `النص يناقش الفكرة بصورة عامة؛ يُنصح بربط الجمل المفتاحية (Topic Sentences) مباشرة بمحور «${topicTitle}».`,
    flowAndTransitions:
      usedLinkers.length >= 2
        ? `انتقال سلس ومنطقي بين الفقرات بفضل توظيف الروابط الأكاديمية (${usedLinkers
            .slice(0, 4)
            .join(", ")}).`
        : "الأفكار واضحة لكن الانتقال بين الجمل يحتاج إلى روابط أكاديمية (Cohesive Devices) مثل Furthermore, However, Consequently.",
    suggestionToImproveFlow:
      "ابدأ كل فقرة عرض بجملة مفتاحية واضحة (Topic Sentence) واربط النتيجة في نهاية الفقرة بـ (Consequently, / Therefore,).",
  };
}

export function detectEnglishErrors(text: string): DiagnosticErrorItem[] {
  const errors: DiagnosticErrorItem[] = [];
  for (const rule of LIVE_INLINE_RULES) {
    const m = text.match(rule.pattern);
    if (m) {
      const errType: DiagnosticErrorItem["errorType"] =
        rule.type === "spelling"
          ? "إملائي"
          : rule.type === "grammar"
          ? "نحوي وتركيبي"
          : rule.type === "punctuation"
          ? "ترقيم وشكل"
          : "أسلوبي وبلاغي";
      errors.push({
        originalWord: m[0].trim(),
        errorType: errType,
        reason: rule.issue,
        eloquentCorrection: rule.fixFn(m).trim(),
      });
    }
  }
  return errors;
}

export function generateEnglishModelForTopic(
  topicTitle: string,
  genre: EnglishArtGenre
): string {
  const cleanTopic =
    topicTitle.trim() || "The Impact of Modern Technology on Society";

  if (genre === "letter") return ENGLISH_MODEL_TEMPLATES.letter.content;
  if (genre === "report") return ENGLISH_MODEL_TEMPLATES.report.content;
  if (genre === "article") return ENGLISH_MODEL_TEMPLATES.article.content;

  const matched = ENGLISH_35_MINISTRY_TOPICS.find(
    (t) =>
      t.title.toLowerCase().includes(cleanTopic.toLowerCase().slice(0, 14)) ||
      cleanTopic.toLowerCase().includes(t.title.toLowerCase().slice(0, 14))
  );

  const hook =
    matched?.goldenHook ||
    `It is widely acknowledged that ${cleanTopic} has become one of the most significant topics shaping our modern world.`;

  return `${cleanTopic}

    ${hook} While many experts highlight its far-reaching impact, it requires thoughtful consideration from everyone. This essay explores the key dimensions of this issue and offers practical insights.

    First and foremost, examining ${cleanTopic} reveals how deeply it influences individuals and communities alike. On a personal level, it directly affects daily productivity, growth, and overall well-being. For instance, real-world experience demonstrates that raising awareness and adopting balanced solutions can yield remarkable results across educational and social sectors.

    Furthermore, addressing ${cleanTopic} effectively involves cooperation across society. By fostering critical thinking, encouraging responsible practices, and supporting innovative initiatives, communities can overcome potential challenges and maximize long-term benefits.

    In conclusion, taking everything into account, dealing wisely with ${cleanTopic} is essential for sustainable progress. Ultimately, a balanced and proactive approach will pave the way for a brighter future in Jordan and beyond.`;
}

export function evaluateEnglishSubmissionLocally(params: {
  text: string;
  topicTitle: string;
  scale: EnglishGradingScale;
  genre: EnglishArtGenre;
}): EvaluationResult {
  const { text, topicTitle, scale, genre } = params;
  const stats = analyzeLiveEnglishText(text, topicTitle, genre);
  const coherence = analyzeEnglishCoherence(text, topicTitle);
  const errors = detectEnglishErrors(text);

  const penaltiesApplied: { rule: string; deduction: number; reason: string }[] =
    [];

  const visualInspection: VisualInspectionResult = {
    hasTitleAtTop: {
      passed: stats.hasTitleLine,
      note: stats.hasTitleLine
        ? "العنوان مكتوب ومناسب للموضوع (Title Case)."
        : "يُفضّل كتابة عنوان واضح بحروف كبيرة (Title Case) في السطر الأول.",
    },
    hasParagraphIndentation: {
      passed: stats.indentedParagraphsCount >= 1 || stats.paragraphCount >= 2,
      note: "بدايات الفقرات منظمة وواضحة.",
    },
    hasClearParagraphs: {
      passed: stats.paragraphCount >= 2,
      note: `النص مقسم إلى ${stats.paragraphCount} فقرات متناسقة.`,
    },
    handwritingAndSpacing: {
      passed: stats.wordCount >= 40,
      note: "الكلمات والجمل واضحة ومقروءة.",
    },
    cleanFromMessyScratchOuts: {
      passed: true,
      note: "النص مرتب ومنسق.",
    },
    lineCountAdequate: {
      passed: stats.wordCount >= 80,
      estimatedLines: stats.estimatedLines,
      note: `عدد الكلمات الحالي (${stats.wordCount} كلمة / ~${stats.estimatedLines} سطراً).`,
    },
  };

  const maxTotal = scale === "grade11_15" ? 15 : 30;
  const maxIdeas = scale === "grade11_15" ? 6 : 10;
  const maxStyles = scale === "grade11_15" ? 5 : 10;
  const maxLang = scale === "grade11_15" ? 4 : 10;

  const ideasRatio = Math.min(
    1,
    (coherence.score / 90) * 0.65 +
      Math.min(0.35, (stats.wordCount / 110) * 0.35)
  );
  const stylesRatio = Math.min(
    1,
    (stats.paragraphCount >= 3 ? 0.55 : 0.4) +
      Math.min(0.45, Math.max(0.25, stats.cohesiveDevicesFound.length * 0.12))
  );
  const langRatio = Math.max(0.35, Math.min(1, 1 - errors.length * 0.1));

  const ideasEarned = Math.max(1, Math.round(ideasRatio * maxIdeas));
  const stylesEarned = Math.max(1, Math.round(stylesRatio * maxStyles));
  const languageEarned = Math.max(1, Math.round(langRatio * maxLang));
  const totalEarned = Math.max(
    1,
    Math.min(maxTotal, ideasEarned + stylesEarned + languageEarned)
  );

  const paragraphsRaw = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.split(/\s+/).length >= 6);

  const paragraphByParagraph = paragraphsRaw.slice(0, 5).map((p, idx, arr) => {
    const wc = p.split(/\s+/).length;
    const role =
      idx === 0
        ? "Paragraph 1 — Introduction (Hook & Thesis)"
        : idx === arr.length - 1 && arr.length >= 3
        ? `Paragraph ${idx + 1} — Conclusion & Recommendation`
        : `Paragraph ${idx + 1} — Main Body (PEEL)`;
    return {
      index: idx + 1,
      role,
      wordCount: wc,
      status: (wc >= 25 ? "strong" : wc >= 15 ? "good" : "needs_work") as
        | "strong"
        | "good"
        | "needs_work",
      feedback:
        wc >= 25
          ? "فقرة متماسكة ومشبعة بالأفكار والربط الأكاديمي."
          : "فقرة قصيرة نسبياً؛ عزّزها بجملة تفسيرية ومثال واقعي (For instance, ...).",
    };
  });

  const vocabularyUpgrades =
    stats.overusedBasicWords.length > 0
      ? stats.overusedBasicWords.slice(0, 4).map((ow) => ({
          basicWord: ow.word,
          betterAlternatives: ow.c1Replacements,
          reasonOrContext: ow.arabicHint,
        }))
      : [
          {
            basicWord: "important role",
            betterAlternatives: [
              "pivotal role",
              "indispensable role",
              "crucial catalyst",
            ],
            reasonOrContext:
              "متلازمة لفظية أكاديمية (C1 Collocation) ترفع علامة الثروة اللغوية.",
          },
          {
            basicWord: "solve the problem",
            betterAlternatives: [
              "mitigate this challenge",
              "address this issue effectively",
              "adopt proactive measures",
            ],
            reasonOrContext:
              "صياغة رسمية راقية تناسب مقالات وتقارير التوجيهي والحادي عشر.",
          },
        ];

  return {
    scale,
    genre: genre === "article" ? "diary" : genre,
    topicTitle,
    extractedText: text,
    totalEarned,
    totalMax: maxTotal,
    ideasScore: { earned: ideasEarned, max: maxIdeas },
    stylesScore: { earned: stylesEarned, max: maxStyles },
    languageScore: { earned: languageEarned, max: maxLang },
    coherenceAnalysis: coherence,
    cefrLevel: stats.estimatedCefr,
    vocabularyUpgrades,
    paragraphByParagraph,
    penaltiesApplied,
    visualInspection,
    criteriaBreakdown: [
      {
        category: `Content, Relevance & Coherence (${maxIdeas} Marks)`,
        earned: ideasEarned,
        max: maxIdeas,
        indicators: [
          {
            name: "ارتباط الأفكار بعنوان الموضوع ومعالجة فكرته المحورية (Topic Relevance)",
            earned: Math.ceil(ideasEarned * 0.5),
            max: Math.ceil(maxIdeas * 0.5),
            passed: coherence.score >= 65,
            feedback: coherence.topicConnection,
          },
          {
            name: "وضوح الطرح وترابط الأفكار والأمثلة الداعمة",
            earned: ideasEarned - Math.ceil(ideasEarned * 0.5),
            max: maxIdeas - Math.ceil(maxIdeas * 0.5),
            passed: stats.wordCount >= 70,
            feedback: coherence.flowAndTransitions,
          },
        ],
      },
      {
        category: `Organization, Cohesion & Style (${maxStyles} Marks)`,
        earned: stylesEarned,
        max: maxStyles,
        indicators: [
          {
            name: "تقسيم الفقرات وتماسك البناء (Introduction, Body, Conclusion)",
            earned: Math.ceil(stylesEarned * 0.5),
            max: Math.ceil(maxStyles * 0.5),
            passed: stats.paragraphCount >= 2,
            feedback: `النص مقسم إلى ${stats.paragraphCount} فقرات.`,
          },
          {
            name: "انسيابية الانتقال بين الجمل وتوظيف الروابط (Cohesive Linkers)",
            earned: stylesEarned - Math.ceil(stylesEarned * 0.5),
            max: maxStyles - Math.ceil(maxStyles * 0.5),
            passed: stats.cohesiveDevicesFound.length >= 1,
            feedback:
              stats.cohesiveDevicesFound.length > 0
                ? `الروابط الموظفة: ${stats.cohesiveDevicesFound.join(", ")}.`
                : "يمكنك إضافة روابط مثل Furthermore, However, Consequently لزيادة سلاسة النص.",
          },
        ],
      },
      {
        category: `Grammar, Vocabulary & Mechanics (${maxLang} Marks)`,
        earned: languageEarned,
        max: maxLang,
        indicators: [
          {
            name: "سلامة القواعد وتنوع المفردات والتراكيب (B2/C1 Range)",
            earned: Math.ceil(languageEarned * 0.6),
            max: Math.ceil(maxLang * 0.6),
            passed: true,
            feedback:
              stats.advancedStructuresFound.length > 0
                ? `تراكيب متقدمة مرصودة: ${stats.advancedStructuresFound.join(", ")}.`
                : "التراكيب اللغوية واضحة؛ ويمكن تعزيزها بـ Passive Voice أو Conditional.",
          },
          {
            name: "سلامة الإملاء (Spelling) والترقيم (Punctuation)",
            earned: languageEarned - Math.ceil(languageEarned * 0.6),
            max: maxLang - Math.ceil(maxLang * 0.6),
            passed: errors.length === 0,
            feedback:
              errors.length === 0
                ? "الإملاء وعلامات الترقيم سليمة."
                : `تم رصد ${errors.length} ملاحظات في الجدول التشخيصي أدناه.`,
          },
        ],
      },
    ],
    diagnosticErrors: errors,
    strengths: [
      "ارتباط النص بفكرة الموضوع المطلوبة.",
      ...(stats.cohesiveDevicesFound.length >= 1
        ? [
            `توظيف جيد لأدوات الربط (${stats.cohesiveDevicesFound
              .slice(0, 4)
              .join(", ")}).`,
          ]
        : []),
      ...(stats.advancedStructuresFound.length >= 1
        ? [
            `تنوع قواعدي ومفرداتي ممتاز (${stats.advancedStructuresFound.join(
              ", "
            )}).`,
          ]
        : []),
    ],
    improvementTips: [
      coherence.suggestionToImproveFlow,
      ...(stats.overusedBasicWords.length > 0
        ? [
            `استبدل الكلمات البسيطة مثل (${stats.overusedBasicWords
              .slice(0, 3)
              .map((w) => w.word)
              .join(", ")}) بمتلازمات أكاديمية B2/C1.`,
          ]
        : []),
    ],
    modelFullMarkVersion: generateEnglishModelForTopic(topicTitle, genre),
    evaluatedBy: "bayan-ministry-engine",
    evaluatedAt: new Date().toLocaleTimeString("ar-JO"),
  };
}
